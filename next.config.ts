import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pin the root so lockfiles in parent folders are never picked up by mistake.
  turbopack: { root: path.resolve(__dirname) },
  // Hostinger's build sandbox refuses loopback connections, which Turbopack's
  // default child processes need to run PostCSS. Worker threads avoid them.
  // Use Node.js 20.19+ or 22 on the host: Tailwind fails on older 20.x here, and
  // Next.js ignores this setting on 24.13.1+.
  experimental: { turbopackPluginRuntimeStrategy: "workerThreads" },
};

export default nextConfig;
