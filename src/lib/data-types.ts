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
  maxGuests: number;
  hasPool: boolean;
  amenities: LocalizedText[];
  pricePerNight: number;
  cleaningFee: number;
  depositPercent: number;
  minNights: number;
  currency: string;
  contactEmail: string;
  contactPhone: string;
};

export type GalleryImage = {
  id: string;
  url: string;
  alt: string;
  order: number;
};

export type BlockedRange = {
  id: string;
  start: string; // ISO date
  end: string; // ISO date
  reason?: string;
};

export type BookingStatus = "pending" | "confirmed" | "cancelled";
export type PaymentProvider = "stripe" | "paypal" | "revolut";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type Booking = {
  id: string;
  checkIn: string; // ISO date
  checkOut: string; // ISO date
  guests: number;
  nights: number;
  pricePerNight: number;
  cleaningFee: number;
  subtotal: number;
  depositAmount: number;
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
  createdAt: string;
};

export type SiteSettings = {
  stripeEnabled: boolean;
  paypalEnabled: boolean;
  revolutEnabled: boolean;
};
