import { useEffect } from "react";
import { clearStoredSession } from "@/shared/auth/clearStoredSession";
import type { SessionStatus } from "@/shared/auth/session";

export const SESSION_CHECK_INTERVAL_MS = 60_000;

export function startSessionMonitor() {
  const controller = new AbortController();
  let checking = false;

  async function verify() {
    if (checking || controller.signal.aborted) return;
    checking = true;

    try {
      const response = await fetch("/api/session", {
        method: "POST",
        cache: "no-store",
        signal: controller.signal,
      });

      if (response.status === 401 && !controller.signal.aborted) {
        controller.abort();
        clearStoredSession();
        window.location.replace("/");
      }
    } catch {
      // Retry at the next check if the server is unreachable.
    } finally {
      checking = false;
    }
  }

  const timer = window.setInterval(verify, SESSION_CHECK_INTERVAL_MS);
  const checkWhenVisible = () => {
    if (document.visibilityState === "visible") void verify();
  };
  document.addEventListener("visibilitychange", checkWhenVisible);

  return () => {
    controller.abort();
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", checkWhenVisible);
  };
}

export function useSessionService(session: SessionStatus) {
  useEffect(() => {
    if (session === "anonymous") {
      clearStoredSession();
    } else if (session === "active" || session === "registration") {
      return startSessionMonitor();
    }
  }, [session]);
}
