import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Les photos de la galerie peuvent être hébergées sur n'importe quel service
    // (Cloudinary, S3, etc.) collé par l'admin depuis le backoffice.
    unoptimized: true,
  },
};

export default nextConfig;
