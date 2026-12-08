import { ReactNode } from "react";
import { AuthProvider } from "@/shared/providers";

import "./global.css";

export const metadata = {
  title: "Iniciar sesión | Evoventa",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
