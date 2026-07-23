import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "La Casita de Nanie",
    short_name: "La Casita",
    description: "Villa de charme avec piscine privée à Ibiza — réservation en ligne.",
    start_url: "/fr",
    display: "standalone",
    background_color: "#f6f6f5",
    theme_color: "#c1652f",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
