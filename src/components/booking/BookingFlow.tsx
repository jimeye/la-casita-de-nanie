"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Calendar from "./Calendar";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/locales";
import type { Listing } from "@/lib/data-types";
import { nightsBetween, type DateRange } from "@/lib/date-utils";

type PaymentMethods = { stripe: boolean; paypal: boolean; revolut: boolean };

declare global {
  interface Window {
    RevolutCheckout?: (publicId: string, mode: string) => Promise<{
      redirect: (opts: {
        successCallback: () => void;
        cancelCallback: () => void;
        errorCallback?: () => void;
      }) => void;
    }>;
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("script load failed"));
    document.body.appendChild(script);
  });
}

export default function BookingFlow({
  listings,
  currency,
  initialListingId,
  dict,
  locale,
}: {
  listings: Listing[];
  currency: string;
  initialListingId?: string;
  dict: Dictionary;
  locale: Locale;
}) {
  const router = useRouter();
  const [listingId, setListingId] = useState<string | null>(
    initialListingId && listings.some((l) => l.id === initialListingId) ? initialListingId : null
  );
  const listing = listings.find((l) => l.id === listingId) || null;

  if (!listing) {
    return <ListingPicker listings={listings} currency={currency} dict={dict} onSelect={setListingId} />;
  }

  return (
    <div>
      <button
        onClick={() => setListingId(null)}
        className="text-sm text-terracotta mb-8 hover:underline"
      >
        {dict.booking.changeListing}
      </button>
      <ListingBookingForm
        listing={listing}
        currency={currency}
        dict={dict}
        locale={locale}
        router={router}
      />
    </div>
  );
}

function ListingPicker({
  listings,
  currency,
  dict,
  onSelect,
}: {
  listings: Listing[];
  currency: string;
  dict: Dictionary;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <p className="text-center text-sm text-ink/60 mb-10">{dict.booking.selectListing}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {listings.map((listing) => (
          <button
            key={listing.id}
            onClick={() => onSelect(listing.id)}
            className="text-left border border-black/10 p-8 hover:border-terracotta transition-colors"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-terracotta mb-3">
              {listing.type === "whole-house" ? dict.home.wholeHouseBadge : dict.home.roomBadge}
            </p>
            <h3 className="text-xl font-serif mb-2">{listing.name.fr}</h3>
            <p className="text-sm text-ink/60 mb-4">{listing.description.fr}</p>
            <p className="text-lg font-serif">
              {listing.pricePerNight} {currency}
              <span className="text-xs text-ink/50 font-sans"> {dict.home.perNight}</span>
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function ListingBookingForm({
  listing,
  currency,
  dict,
  locale,
  router,
}: {
  listing: Listing;
  currency: string;
  dict: Dictionary;
  locale: Locale;
  router: ReturnType<typeof useRouter>;
}) {
  const [unavailable, setUnavailable] = useState<DateRange[]>([]);
  const [methods, setMethods] = useState<PaymentMethods>({ stripe: false, paypal: false, revolut: false });

  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [guests, setGuests] = useState(Math.min(2, listing.capacity));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "paypal" | "revolut" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/availability?listingId=${listing.id}`)
      .then((r) => r.json())
      .then(setUnavailable)
      .catch(() => setUnavailable([]));
    fetch("/api/payments/methods")
      .then((r) => r.json())
      .then((m: PaymentMethods) => {
        setMethods(m);
        setPaymentMethod(m.stripe ? "stripe" : m.paypal ? "paypal" : m.revolut ? "revolut" : null);
      })
      .catch(() => setMethods({ stripe: false, paypal: false, revolut: false }));
  }, [listing.id]);

  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const subtotal = nights > 0 ? nights * listing.pricePerNight + listing.cleaningFee : 0;
  const deposit = subtotal > 0 ? Math.round(subtotal * (listing.depositPercent / 100) * 100) / 100 : 0;
  const remaining = subtotal - deposit;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!checkIn || !checkOut) {
      setError(dict.booking.invalidDates);
      return;
    }
    if (nights < listing.minNights) {
      setError(dict.booking.minNights.replace("{min}", String(listing.minNights)));
      return;
    }
    if (!name || !email || !phone) {
      setError(dict.booking.requiredFields);
      return;
    }
    if (!paymentMethod) {
      setError(dict.booking.paymentUnavailable);
      return;
    }

    setLoading(true);
    try {
      const bookingRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          checkIn,
          checkOut,
          guests,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          message,
          locale,
        }),
      });
      const bookingData = await bookingRes.json();
      if (!bookingRes.ok || !bookingData.ok) {
        setError(bookingData.error || dict.booking.invalidDates);
        setLoading(false);
        return;
      }
      const bookingId = bookingData.booking.id as string;

      if (paymentMethod === "stripe") {
        const res = await fetch("/api/payments/stripe/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId, locale }),
        });
        const data = await res.json();
        if (data.ok && data.url) {
          window.location.href = data.url;
          return;
        }
        setError(data.error || dict.booking.paymentUnavailable);
      } else if (paymentMethod === "paypal") {
        const res = await fetch("/api/payments/paypal/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId, locale }),
        });
        const data = await res.json();
        if (data.ok && data.url) {
          window.location.href = data.url;
          return;
        }
        setError(data.error || dict.booking.paymentUnavailable);
      } else if (paymentMethod === "revolut") {
        const res = await fetch("/api/payments/revolut/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId, locale }),
        });
        const data = await res.json();
        if (!data.ok || !data.publicId) {
          setError(data.error || dict.booking.paymentUnavailable);
          setLoading(false);
          return;
        }
        const embedUrl =
          data.mode === "live"
            ? "https://merchant.revolut.com/embed.js"
            : "https://sandbox-merchant.revolut.com/embed.js";
        await loadScript(embedUrl);
        if (!window.RevolutCheckout) {
          setError(dict.booking.paymentUnavailable);
          setLoading(false);
          return;
        }
        const instance = await window.RevolutCheckout(data.publicId, data.mode);
        instance.redirect({
          successCallback: () =>
            router.push(`/${locale}/booking/success?booking=${bookingId}&order=${data.orderId}`),
          cancelCallback: () => router.push(`/${locale}/booking/cancel?booking=${bookingId}`),
        });
        return;
      }
    } catch {
      setError(dict.booking.paymentUnavailable);
    }
    setLoading(false);
  }

  const noMethodsAvailable = !methods.stripe && !methods.paypal && !methods.revolut;

  return (
    <div>
      <div className="mb-10 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-terracotta mb-2">
          {listing.type === "whole-house" ? dict.home.wholeHouseBadge : dict.home.roomBadge}
        </p>
        <h2 className="text-2xl font-serif">{listing.name.fr}</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-16">
        <div>
          <p className="text-sm text-ink/60 mb-6">{dict.booking.selectDates}</p>
          <Calendar
            unavailable={unavailable}
            checkIn={checkIn}
            checkOut={checkOut}
            onChange={(a, b) => {
              setCheckIn(a);
              setCheckOut(b);
            }}
            labels={{
              available: dict.booking.available,
              booked: dict.booking.booked,
              selected: dict.booking.selected,
              legend: dict.booking.legend,
            }}
          />
        </div>

        <form onSubmit={handleSubmit} className="border border-black/10 p-8">
          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <p className="text-ink/50 uppercase tracking-wide text-[11px] mb-1">{dict.booking.checkin}</p>
              <p className="font-serif text-lg">{checkIn || "—"}</p>
            </div>
            <div>
              <p className="text-ink/50 uppercase tracking-wide text-[11px] mb-1">{dict.booking.checkout}</p>
              <p className="font-serif text-lg">{checkOut || "—"}</p>
            </div>
          </div>

          <label className="block mb-4">
            <span className="text-xs uppercase tracking-wide text-ink/50">{dict.booking.guests}</span>
            <input
              type="number"
              min={1}
              max={listing.capacity}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="mt-1 w-full border border-black/10 px-3 py-2 bg-transparent"
            />
          </label>

          <label className="block mb-4">
            <span className="text-xs uppercase tracking-wide text-ink/50">{dict.booking.name}</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border border-black/10 px-3 py-2 bg-transparent"
            />
          </label>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <label className="block">
              <span className="text-xs uppercase tracking-wide text-ink/50">{dict.booking.email}</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-black/10 px-3 py-2 bg-transparent"
              />
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-wide text-ink/50">{dict.booking.phone}</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full border border-black/10 px-3 py-2 bg-transparent"
              />
            </label>
          </div>

          <label className="block mb-6">
            <span className="text-xs uppercase tracking-wide text-ink/50">{dict.booking.message}</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="mt-1 w-full border border-black/10 px-3 py-2 bg-transparent"
            />
          </label>

          {nights > 0 && (
            <div className="border-t border-black/10 pt-4 mb-6 text-sm space-y-1.5">
              <Row label={`${dict.booking.pricePerNight} × ${nights} ${dict.common.nightsShort}`} value={`${nights * listing.pricePerNight} ${currency}`} />
              <Row label={dict.booking.cleaningFee} value={`${listing.cleaningFee} ${currency}`} />
              <Row label={dict.booking.subtotal} value={`${subtotal} ${currency}`} bold />
              <Row label={dict.booking.deposit} value={`${deposit.toFixed(2)} ${currency}`} accent />
              <Row label={dict.booking.remaining} value={`${remaining.toFixed(2)} ${currency}`} />
            </div>
          )}

          {!noMethodsAvailable && (
            <div className="mb-6">
              <p className="text-xs uppercase tracking-wide text-ink/50 mb-2">{dict.booking.paymentMethod}</p>
              <div className="flex flex-col gap-2 text-sm">
                {methods.stripe && (
                  <PaymentOption selected={paymentMethod === "stripe"} onClick={() => setPaymentMethod("stripe")}>
                    {dict.booking.payWithStripe}
                  </PaymentOption>
                )}
                {methods.paypal && (
                  <PaymentOption selected={paymentMethod === "paypal"} onClick={() => setPaymentMethod("paypal")}>
                    {dict.booking.payWithPaypal}
                  </PaymentOption>
                )}
                {methods.revolut && (
                  <PaymentOption selected={paymentMethod === "revolut"} onClick={() => setPaymentMethod("revolut")}>
                    {dict.booking.payWithRevolut}
                  </PaymentOption>
                )}
              </div>
            </div>
          )}

          {noMethodsAvailable && (
            <p className="text-sm text-ink/50 mb-6">{dict.booking.paymentUnavailable}</p>
          )}

          {error && <p className="text-sm text-terracotta mb-4">{error}</p>}

          <button
            type="submit"
            disabled={loading || noMethodsAvailable}
            className="w-full rounded-full bg-terracotta text-white py-3 text-sm tracking-wide hover:bg-terracotta-dark transition-colors disabled:opacity-40"
          >
            {loading ? dict.booking.processing : dict.booking.submit}
          </button>
        </form>
      </div>
    </div>
  );
}

function Row({ label, value, bold, accent }: { label: string; value: string; bold?: boolean; accent?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-medium" : ""} ${accent ? "text-terracotta" : "text-ink/70"}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function PaymentOption({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left px-4 py-3 border transition-colors ${
        selected ? "border-terracotta bg-terracotta/5" : "border-black/10 hover:border-black/30"
      }`}
    >
      {children}
    </button>
  );
}
