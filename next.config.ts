import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Google Maps thumbnails are already tiny; skip the optimizer to avoid
    // proxying ~9k remote images at runtime.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "lh5.googleusercontent.com" },
      { protocol: "https", hostname: "streetviewpixels-pa.googleapis.com" },
      { protocol: "https", hostname: "maps.googleapis.com" },
    ],
  },
};

export default nextConfig;
