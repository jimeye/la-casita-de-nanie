import { z } from "zod";
import { formatIban, isValidIban } from "./iban";

export const createBookingSchema = z.object({
  listingId: z.string().min(1),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  guests: z.number().int().min(1).max(20),
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email(),
  customerPhone: z.string().trim().min(5).max(40),
  message: z.string().trim().max(2000).optional(),
  locale: z.enum(["fr", "en", "es"]),
  provider: z.enum(["stripe", "paypal", "revolut", "transfer"]),
  website: z.string().optional(), // piège à robots
});

export const paymentCreateSchema = z.object({
  bookingId: z.uuid(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(5).max(3000),
  website: z.string().optional(),
});

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const localized = z.object({ fr: z.string().trim(), en: z.string().trim(), es: z.string().trim() });
const optionalUrl = z.union([z.literal(""), z.url({ protocol: /^https$/ })]).optional();

export const adminBookingSchema = z.object({
  listingId: z.string().min(1),
  checkIn: isoDate,
  checkOut: isoDate,
  guests: z.number().int().min(1).max(20),
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.union([z.literal(""), z.email()]),
  customerPhone: z.string().trim().max(40),
  locale: z.enum(["fr", "en", "es"]),
  depositPaid: z.boolean(),
  adminNote: z.string().trim().max(2000).optional(),
});

export const adminBookingActionSchema = z.object({
  id: z.uuid(),
  action: z.enum(["confirm", "cancel", "depositPaid", "refunded", "balancePaid", "balanceUnpaid", "note"]),
  note: z.string().trim().max(2000).optional(),
});

export const blockedRangeSchema = z
  .object({
    start: isoDate,
    end: isoDate,
    reason: z.string().trim().max(200).optional(),
    listingId: z.string().optional(),
  })
  .refine((r) => r.end > r.start, "La fin doit être après le début");

export const listingsSchema = z
  .array(
    z.object({
      id: z.string().min(1),
      type: z.enum(["room", "whole-house"]),
      order: z.number(),
      name: localized.refine((n) => n.fr.length > 0, "Le nom en français est obligatoire"),
      description: localized,
      capacity: z.number().int().min(1).max(20),
      bedrooms: z.number().int().min(1).max(20),
      pricePerNight: z.number().positive("Le prix par nuit doit être supérieur à 0"),
      cleaningFee: z.number().min(0),
      minNights: z.number().int().min(1).max(60),
    })
  )
  .min(1);

export const gallerySchema = z.array(
  z.object({
    id: z.string().min(1),
    url: z.string().regex(/^(https:\/\/|\/)/, "Adresse de photo invalide"),
    alt: z.string().trim().min(1, "Chaque photo a besoin d'une description").max(200),
    order: z.number(),
    listingId: z.string().optional(),
  })
);

export const villaSchema = z.object({
  name: z.string().trim().min(1),
  tagline: localized,
  description: localized,
  address: z.string().trim(),
  city: z.string().trim(),
  lat: z.number(),
  lng: z.number(),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().int().min(0),
  hasPool: z.boolean(),
  amenities: z.array(localized),
  currency: z.string().regex(/^[A-Z]{3}$/, "Devise : 3 lettres, par exemple EUR"),
  contactEmail: z.email("Email de contact invalide"),
  contactPhone: z.string().trim(),
  instagram: optionalUrl,
  facebook: optionalUrl,
});

export const settingsSchema = z.object({
  bank: z
    .object({
      holder: z.string().trim().min(2, "Indiquez le titulaire du compte").max(70),
      iban: z.string().refine(isValidIban, "Cet IBAN est incorrect, vérifiez-le").transform(formatIban),
      bic: z.union([z.literal(""), z.string().trim().toUpperCase().regex(/^[A-Z0-9]{8}([A-Z0-9]{3})?$/, "Ce BIC est incorrect")]).optional(),
    })
    .optional(),
  stripeEnabled: z.boolean(),
  paypalEnabled: z.boolean(),
  revolutEnabled: z.boolean(),
});
