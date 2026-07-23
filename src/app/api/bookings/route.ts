import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getListing, getVilla, addBooking } from "@/lib/data";
import { isListingRangeAvailable } from "@/lib/availability";
import { createBookingSchema } from "@/lib/validation";
import type { Booking } from "@/lib/data-types";

function nightsBetween(checkIn: string, checkOut: string) {
  const start = new Date(checkIn + "T00:00:00Z").getTime();
  const end = new Date(checkOut + "T00:00:00Z").getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Données invalides" }, { status: 400 });
    }
    const input = parsed.data;

    const nights = nightsBetween(input.checkIn, input.checkOut);
    if (nights <= 0) {
      return NextResponse.json({ ok: false, error: "Dates invalides" }, { status: 400 });
    }

    const listing = await getListing(input.listingId);
    if (!listing) {
      return NextResponse.json({ ok: false, error: "Hébergement introuvable" }, { status: 404 });
    }
    const villa = await getVilla();

    if (nights < listing.minNights) {
      return NextResponse.json(
        { ok: false, error: `Séjour minimum de ${listing.minNights} nuits` },
        { status: 400 }
      );
    }
    if (input.guests > listing.capacity) {
      return NextResponse.json(
        { ok: false, error: `${listing.capacity} voyageurs maximum` },
        { status: 400 }
      );
    }

    const available = await isListingRangeAvailable(input.listingId, input.checkIn, input.checkOut);
    if (!available) {
      return NextResponse.json(
        { ok: false, error: "Ces dates ne sont plus disponibles" },
        { status: 409 }
      );
    }

    const subtotal = nights * listing.pricePerNight + listing.cleaningFee;
    const depositAmount = Math.round(subtotal * (listing.depositPercent / 100) * 100) / 100;

    const booking: Booking = {
      id: randomUUID(),
      listingId: listing.id,
      listingName: listing.name.fr,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      guests: input.guests,
      nights,
      pricePerNight: listing.pricePerNight,
      cleaningFee: listing.cleaningFee,
      subtotal,
      depositAmount,
      totalAmount: subtotal,
      currency: villa.currency,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      message: input.message,
      status: "pending",
      paymentStatus: "pending",
      createdAt: new Date().toISOString(),
    };

    await addBooking(booking);

    return NextResponse.json({ ok: true, booking });
  } catch (error) {
    console.error("Create booking error:", error);
    return NextResponse.json({ ok: false, error: "Erreur serveur" }, { status: 500 });
  }
}
