import type { GalleryImage, Listing } from "./data-types";

/** Photos propres au séjour ; à défaut, visuel d'attente (chambre) ou photos générales (maison). */
export function listingImages(listing: Listing, gallery: GalleryImage[]): GalleryImage[] {
  const sorted = [...gallery].sort((a, b) => a.order - b.order);
  const own = sorted.filter((img) => img.listingId === listing.id);
  if (own.length > 0) return own;
  if (listing.type === "whole-house") return sorted.filter((img) => !img.listingId);
  return [
    { id: `${listing.id}-todo`, url: "/images/placeholder-bedroom.svg", alt: listing.name.fr, order: 0, listingId: listing.id },
  ];
}
