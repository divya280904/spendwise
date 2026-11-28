import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Transpile packages that cause SSR vendor chunk splitting issues on Windows
  transpilePackages: ["lucide-react", "recharts"],
};

export default nextConfig;
