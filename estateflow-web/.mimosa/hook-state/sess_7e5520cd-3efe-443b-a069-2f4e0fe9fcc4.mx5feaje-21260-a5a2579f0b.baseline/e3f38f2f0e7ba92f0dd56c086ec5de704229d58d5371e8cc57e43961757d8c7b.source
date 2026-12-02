import path from "node:path";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const nextConfig = (phase: string): NextConfig => ({
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  // Keep the long-running dev server's output separate from production builds.
  // Sharing .next lets `next dev` and `next build` overwrite each other's
  // server chunks, which can surface as "Cannot find module './887.js'".
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  // The repository root also contains a Flutter app and another lockfile.
  // Pin tracing to this app so the build does not infer C:\Users\HP.
  outputFileTracingRoot: path.join(__dirname),
});

export default nextConfig;
