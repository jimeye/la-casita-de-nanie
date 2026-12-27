import type { Metadata, Viewport } from "next";
import { Italiana, Manrope } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/site-url";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope" });
// Alternative libre la plus proche de Melodrama (Fontshare) : à remplacer ici si besoin
const italiana = Italiana({ weight: "400", subsets: ["latin"], variable: "--font-italiana" });

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: "La Casita de Nanie — Villa à Ibiza",
  description: "Villa de charme avec piscine privée à Ibiza. 4 chambres, 3 salles de bain. Réservation en ligne.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#e8e4d9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${italiana.variable}`}>
      <body>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
