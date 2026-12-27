import type { Listing } from "./data-types";

/** Acompte demandé à la réservation, en pourcentage du total du séjour. */
export const DEPOSIT_PERCENT = 30;

/** Calcul unique du prix, utilisé par le formulaire et par le serveur (qui fait foi). */
export function quote(listing: Pick<Listing, "pricePerNight" | "cleaningFee">, nights: number) {
  const totalCents = Math.round(nights * listing.pricePerNight * 100) + Math.round(listing.cleaningFee * 100);
  const depositCents = Math.round((totalCents * DEPOSIT_PERCENT) / 100);
  return {
    total: totalCents / 100,
    deposit: depositCents / 100,
    balance: (totalCents - depositCents) / 100,
  };
}

export const toCents = (amount: number) => Math.round(amount * 100);
