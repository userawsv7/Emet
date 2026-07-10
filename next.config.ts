import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable static optimization where possible
  reactStrictMode: true,

  // Configure for Vercel deployment
  output: 'standalone',
};

export default nextConfig;