import { z } from "zod";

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
});

export const paymentCreateSchema = z.object({
  bookingId: z.string().min(1),
  locale: z.enum(["fr", "en", "es"]),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(5).max(3000),
  website: z.string().optional(),
});
