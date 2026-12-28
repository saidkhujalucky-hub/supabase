import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/supabase",
  images: { unoptimized: true },
};

export default nextConfig;
