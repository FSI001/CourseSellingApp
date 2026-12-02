import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // These packages must run in Node, not be bundled: PGlite ships WASM,
  // postgres.js opens raw sockets and bcryptjs is used only on the server.
  serverExternalPackages: ["@electric-sql/pglite", "postgres", "bcryptjs"],
  poweredByHeader: false,
};

export default withNextIntl(nextConfig);
