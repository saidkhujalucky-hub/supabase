import type { NextConfig } from "next";

// GitHub Pages serves the static export from /supabase, while Vercel
// serves the app from the domain root. Do not apply GitHub Pages' basePath
// to Vercel deployments, otherwise all CSS and JS assets return 404.
const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: "export",
  ...(isGitHubPages ? { basePath: "/supabase" } : {}),
  images: { unoptimized: true },
};

export default nextConfig;
