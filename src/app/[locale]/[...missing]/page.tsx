import { notFound } from "next/navigation";

/** Toute adresse inconnue affiche la page 404 du site, avec son en-tête et son pied de page. */
export default function Missing() {
  notFound();
}
