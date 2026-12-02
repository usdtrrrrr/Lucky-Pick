import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enforces React Strict Mode checks in development regardless of framework defaults.
  reactStrictMode: true,
  // Permits Next.js dev asset requests proxied from Cloud Run preview origins (*.run.app).
  allowedDevOrigins: ["**.run.app"],
};

export default nextConfig;
