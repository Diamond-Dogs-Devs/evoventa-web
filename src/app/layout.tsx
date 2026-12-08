import type { ReactNode } from "react";
import { getSession } from "@/shared/auth/session";
import { PWARegister } from "@/shared/providers";
import "./globals.css";

export const metadata = {
  manifest: "/manifest.webmanifest",
};

export default async function RootLayout({
  anonym,
  admin,
}: {
  anonym: ReactNode;
  admin: ReactNode;
}) {
  const session = await getSession();

  return (
    <html lang="es">
      <body>
        <PWARegister />
        {session && !session.requiresBusinessRegistration ? admin : anonym}
      </body>
    </html>
  );
}
