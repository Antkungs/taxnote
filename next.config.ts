import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone build = self-contained server.js that Electron spawns for the
  // desktop app. Harmless for the plain web deploy too.
  output: "standalone",
  // better-sqlite3 is a native addon — never bundle it into the server trace.
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
