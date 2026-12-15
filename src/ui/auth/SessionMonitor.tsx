"use client";

import type { SessionStatus } from "@/shared/auth/session";
import { useSessionService } from "./hooks/useSessionService";

export function SessionMonitor({ session }: { session: SessionStatus }) {
  useSessionService(session);
  return null;
}
