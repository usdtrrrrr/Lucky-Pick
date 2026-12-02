import type { NextConfig } from "next";

function getAppHostOrigin(): string[] {
  const appUrl = process.env.APP_URL;
  if (!appUrl) {
    return [];
  }
  try {
    return [new URL(appUrl).hostname];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: [
    "**.run.app",
    "*.run.app",
    "localhost",
    "127.0.0.1",
    ...getAppHostOrigin(),
  ],
};

export default nextConfig;
