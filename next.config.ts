import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hosts allowed to load the dev server from another device on the LAN,
  // e.g. DEV_ALLOWED_ORIGINS=192.168.0.110 (comma-separated, set in .env.local).
  allowedDevOrigins: (process.env.DEV_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};

export default nextConfig;
