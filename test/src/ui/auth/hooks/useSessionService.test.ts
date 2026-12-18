import { deepEqual, equal, ok } from "node:assert/strict";
import { test } from "node:test";
import { startSessionMonitor } from "@/ui/auth/hooks/useSessionService";

type MonitorHarness = {
  tick: () => Promise<void>;
  stop: () => void;
  redirects: string[];
  removedItems: string[];
};

async function withMonitor(
  fetchSession: () => Promise<Response>,
  run: (monitor: MonitorHarness) => Promise<void>
) {
  const keys = ["window", "document", "localStorage", "sessionStorage", "fetch"];
  const descriptors = keys.map((key) => Object.getOwnPropertyDescriptor(globalThis, key));
  const redirects: string[] = [];
  const removedItems: string[] = [];
  let tick: (() => Promise<void>) | undefined;
  let hasVisibilityListener = false;

  const browser = {
    window: {
      setInterval: (callback: () => Promise<void>, interval: number) => {
        equal(interval, 60_000);
        tick = callback;
        return 1;
      },
      clearInterval: (id: number) => equal(id, 1),
      location: { replace: (url: string) => redirects.push(url) },
    },
    document: {
      visibilityState: "visible",
      addEventListener: (name: string) => {
        equal(name, "visibilitychange");
        hasVisibilityListener = true;
      },
      removeEventListener: (name: string) => {
        equal(name, "visibilitychange");
        hasVisibilityListener = false;
      },
    },
    localStorage: { removeItem: (key: string) => removedItems.push(key) },
    sessionStorage: { clear: () => removedItems.push("sessionStorage") },
    fetch: (url: string, options: RequestInit) => {
      equal(url, "/api/session");
      equal(options.method, "POST");
      equal(options.cache, "no-store");
      return fetchSession();
    },
  };

  for (const [key, value] of Object.entries(browser)) {
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }

  const stop = startSessionMonitor();
  try {
    ok(tick);
    equal(hasVisibilityListener, true);
    await run({ tick, stop, redirects, removedItems });
  } finally {
    stop();
    equal(hasVisibilityListener, false);
    keys.forEach((key, index) => {
      const descriptor = descriptors[index];
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
}

test("[OK] comprueba la sesión cada minuto y solo redirige al confirmar la expiración", async () => {
  const statuses = [204, 503, 401];
  await withMonitor(async () => new Response(null, { status: statuses.shift() }), async (monitor) => {
    await monitor.tick();
    await monitor.tick();
    deepEqual(monitor.redirects, []);

    await monitor.tick();
    deepEqual(monitor.redirects, ["/"]);
    deepEqual(monitor.removedItems, ["token", "user", "sessionStorage"]);
  });
});

test("[ERROR] evita comprobaciones simultáneas y descarta el resultado al desmontar", async () => {
  let calls = 0;
  let resolve!: (response: Response) => void;
  const pending = new Promise<Response>((complete) => { resolve = complete; });

  await withMonitor(() => {
    calls++;
    return pending;
  }, async (monitor) => {
    const checking = monitor.tick();
    await monitor.tick();
    equal(calls, 1);

    monitor.stop();
    resolve(new Response(null, { status: 401 }));
    await checking;
    deepEqual(monitor.redirects, []);
    deepEqual(monitor.removedItems, []);
  });
});
