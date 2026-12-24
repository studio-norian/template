import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  basePath,
  trailingSlash: Boolean(basePath),
  output: "export",
  turbopack: { root: process.cwd() },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
