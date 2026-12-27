import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Les photos locales sont optimisées. Celles que l'admin colle depuis un autre
    // hébergeur sont servies telles quelles (voir components/Photo.tsx).
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
