import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pbs.twimg.com",
      },
      {
        protocol: "https",
        hostname: "stars.github.com",
      },
      {
        protocol: "https",
        hostname: "avatars0.githubusercontent.com",
      },
    ],
  },
};

export default nextConfig;
