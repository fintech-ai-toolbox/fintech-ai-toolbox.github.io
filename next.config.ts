import type { NextConfig } from "next";

const isStaticExport = process.env.GITPRESS_STATIC_EXPORT === "true";
const basePath = process.env.GITPRESS_BASE_PATH || "";

const nextConfig: NextConfig = {
  ...(isStaticExport
    ? {
        output: "export",
        trailingSlash: true,
        images: { unoptimized: true },
        ...(basePath ? { basePath } : {}),
      }
    : {}),
  serverExternalPackages: ["libsodium-wrappers"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
