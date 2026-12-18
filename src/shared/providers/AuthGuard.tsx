"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

const getToken = () => localStorage.getItem("token");

// The server has no localStorage, so it always renders nothing. Reading the
// token through useSyncExternalStore (with a server snapshot) keeps the first
// client render equal to the server HTML and avoids a hydration mismatch.
const getServerToken = () => null;

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const token = useSyncExternalStore(subscribe, getToken, getServerToken);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      router.replace("/");
    }
  }, [router]);

  if (!token) return null;

  return <>{children}</>;
}
