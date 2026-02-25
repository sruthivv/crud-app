import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://api.restful-api.dev/:path*",
      },
    ];
  },
};

export default nextConfig;
