import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  turbopack: {
    root: "D:\\Projects\\room-rental",
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
