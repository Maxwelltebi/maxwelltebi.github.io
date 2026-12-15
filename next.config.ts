import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages: `npm run build` writes the whole site to `out/`.
 * Cache Components and Partial Prefetching are off because static export does not support them yet.
 * If the site is ever served from a sub-path (a repo not named maxwelltebi.github.io), set basePath here.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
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
