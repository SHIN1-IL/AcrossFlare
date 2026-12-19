import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import {
  MARKETING_CACHE_CONTROL,
  MARKETING_CACHE_SOURCES,
  MARKETING_CDN_CACHE_CONTROL,
  PRIVATE_CACHE_SOURCES,
  PRIVATE_NO_STORE,
} from "./src/lib/http-cache";
import { securityHeadersForRuntime } from "./src/lib/security-headers";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const fastApiOrigin =
  process.env.FASTAPI_INTERNAL_URL ?? process.env.FASTAPI_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  async rewrites() {
    return [
      {
        source: "/api/v1/subscription",
        destination: `${fastApiOrigin}/api/v1/subscription`,
      },
      {
        source: "/api/v1/subscription/:token",
        destination: `${fastApiOrigin}/api/v1/subscription/:token`,
      },
    ];
  },
  outputFileTracingIncludes: {
    "/*": ["./messages/**/*", "./prisma/**/*"],
  },
  serverExternalPackages: ["@prisma/client", "prisma", "undici", "ssh2"],
  async headers() {
    const security = securityHeadersForRuntime(process.env.NODE_ENV);
    return [
      {
        // :path* is zero-or-more, so this includes "/".
        source: "/:path*",
        headers: [...security],
      },
      {
        source: "/across-mark.svg",
        headers: [{ key: "Cache-Control", value: "no-store, must-revalidate" }],
      },
      {
        source: "/marketing/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      ...MARKETING_CACHE_SOURCES.map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: MARKETING_CACHE_CONTROL },
          { key: "CDN-Cache-Control", value: MARKETING_CDN_CACHE_CONTROL },
          { key: "Cloudflare-CDN-Cache-Control", value: MARKETING_CDN_CACHE_CONTROL },
          { key: "Vary", value: "Accept-Encoding" },
        ],
      })),
      ...PRIVATE_CACHE_SOURCES.map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: PRIVATE_NO_STORE }],
      })),
    ];
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: ["**/.git/**", "**/.next/**", "**/node_modules/**"],
      };
    }
    return config;
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default withNextIntl(nextConfig);
