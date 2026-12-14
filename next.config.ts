import type { NextConfig } from "next";

// GitHub Pages serves this repo under /keshet. Vercel / local stay at /.
const basePath = process.env.GITHUB_PAGES === "1" ? "/keshet" : "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
