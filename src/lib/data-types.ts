export type LocalizedText = {
  fr: string;
  en: string;
  es: string;
};

export type VillaData = {
  name: string;
  tagline: LocalizedText;
  description: LocalizedText;
  address: string;
  city: string;
  lat: number;
  lng: number;
  bedrooms: number;
  bathrooms: number;
  hasPool: boolean;
  amenities: LocalizedText[];
  currency: string;
  contactEmail: string;
  contactPhone: string;
  instagram?: string; // URL complète
  facebook?: string; // URL complète
};

export type ListingType = "room" | "whole-house";

export type Listing = {
  id: string;
  type: ListingType;
  order: number;
  name: LocalizedText;
  description: LocalizedText;
  capacity: number;
  bedrooms: number;
  pricePerNight: number;
  cleaningFee: number;
  minNights: number;
};

export type GalleryImage = {
  id: string;
  url: string;
  alt: string;
  order: number;
  listingId?: string; // undefined = photo générale de la maison
};

export type BlockedRange = {
  id: string;
  start: string; // ISO date
  end: string; // ISO date
  reason?: string;
  listingId?: string; // undefined = blocage global (toute la maison)
};

export type BookingStatus = "pending" | "confirmed" | "cancelled";
export type PaymentProvider = "stripe" | "paypal" | "revolut" | "transfer" | "manual";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type Booking = {
  id: string;
  listingId: string;
  listingName: string;
  checkIn: string; // ISO date
  checkOut: string; // ISO date
  guests: number;
  nights: number;
  pricePerNight: number;
  cleaningFee: number;
  depositAmount: number;
  balanceAmount: number; // solde à régler sur place
  balancePaid: boolean;
  totalAmount: number;
  currency: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  message?: string;
  status: BookingStatus;
  paymentProvider?: PaymentProvider;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  locale: "fr" | "en" | "es";
  source: "online" | "admin";
  holdExpiresAt?: string; // dates retenues pendant le paiement
  needsReview?: boolean; // payée alors que les dates n'étaient plus libres
  adminNote?: string;
  createdAt: string;
};

/** Compte sur lequel les clients virent l'acompte. */
export type BankAccount = { holder: string; iban: string; bic?: string };

export type SiteSettings = {
  bank?: BankAccount; // absent = virement non proposé
  stripeEnabled: boolean;
  paypalEnabled: boolean;
  revolutEnabled: boolean;
};
