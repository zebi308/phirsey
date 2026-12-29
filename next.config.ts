import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pin the root so lockfiles in parent folders are never picked up by mistake.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
