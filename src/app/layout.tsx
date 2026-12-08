import type { ReactNode } from "react";
import { getSession } from "@/shared/auth/session";
import type { Metadata, Viewport } from "next";
import { PWARegister } from "@/shared/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Evoventa",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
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

  return (
    <html lang="es">
      <body>
        <PWARegister />
        {session && !session.requiresBusinessRegistration ? admin : anonym}
      </body>
    </html>
  );
}
