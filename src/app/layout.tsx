import type { ReactNode } from "react";
import { getSession } from "@/shared/auth/session";
import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { PWARegister } from "@/shared/providers";
import { SessionMonitor } from "@/ui/auth/SessionMonitor";
import "./globals.css";

export const metadata: Metadata = {
  title: "Evoventa",
  manifest: "/manifest.webmanifest",
  icons: {
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  appleWebApp: {
    capable: true,
    title: "Evoventa",
    statusBarStyle: "black",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
};

export default async function RootLayout({
  anonym,
  admin,
}: {
  anonym: ReactNode;
  admin: ReactNode;
}) {
  const session = await getSession();
  if (session === "expired") redirect("/api/session");

  return (
    <html lang="es">
      <body>
        <PWARegister />
        <SessionMonitor session={session} />
        {session === "active" ? admin : anonym}
      </body>
    </html>
  );
}
