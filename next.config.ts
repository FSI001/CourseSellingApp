import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These packages must run in Node, not be bundled: PGlite ships WASM,
  // postgres.js opens raw sockets and bcryptjs is used only on the server.
  serverExternalPackages: ["@electric-sql/pglite", "postgres", "bcryptjs"],
  poweredByHeader: false,
};

export default nextConfig;
