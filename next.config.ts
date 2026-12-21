
import type { NextConfig } from "next";

import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_BASE_PATH: isGitHubPages ? "/you-may-need-it" : "",
  },

  ...(isGitHubPages
    ? {
      output: "export" as const,
      basePath: "/you-may-need-it",
      trailingSlash: true,
    }
    : {
      cacheComponents: true,
      partialPrefetching: true,
    }),

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
