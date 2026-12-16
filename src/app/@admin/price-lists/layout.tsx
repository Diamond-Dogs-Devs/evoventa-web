import { ReactNode } from "react";
import { AuthGuard } from "@/shared/providers";

export default function RootLayout({ children }: { children: ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>;
}
