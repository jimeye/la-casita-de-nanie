"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Calendar from "./Calendar";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/locales";
import type { Listing } from "@/lib/data-types";
import { quote } from "@/lib/pricing";
import { nightsBetween, type DateRange } from "@/lib/date-utils";

type Provider = "transfer" | "stripe" | "paypal" | "revolut";
type PaymentMethods = Record<Provider, boolean>;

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
    return <ListingPicker listings={listings} currency={currency} dict={dict} locale={locale} onSelect={setListingId} />;
  }

  return (
    <div>
      <button
        onClick={() => setListingId(null)}
        className="mb-8 underline"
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
  locale,
  onSelect,
}: {
  listings: Listing[];
  currency: string;
  dict: Dictionary;
  locale: Locale;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <p className="text-center text-lg mb-10">{dict.booking.selectListing}</p>
      <p className="mx-auto -mt-6 mb-10 max-w-xl text-center font-light">{dict.booking.depositInfo}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {listings.map((listing) => (
          <button
            key={listing.id}
            onClick={() => onSelect(listing.id)}
            className="text-left rounded-photo border border-ink/35 p-8 transition-colors duration-500 hover:bg-black hover:text-sand"
          >
            <p className="text-sm mb-3">
              {listing.type === "whole-house" ? dict.home.wholeHouseBadge : dict.home.roomBadge}
            </p>
            <h2 className="text-4xl mb-3">{listing.name[locale]}</h2>
            <p className="font-light mb-6">{listing.description[locale]}</p>
            <p className="text-lg">
              {listing.pricePerNight} {currency}
              <span className="text-sm font-light"> {dict.home.perNight}</span>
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
  const t = dict.booking;
  const [unavailable, setUnavailable] = useState<DateRange[] | null>(null);
  const [methods, setMethods] = useState<PaymentMethods | null>(null);
  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [chosen, setChosen] = useState<Provider | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async <T,>(url: string): Promise<T> => {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(url);
      return res.json();
    };
    Promise.all([
      load<DateRange[]>(`/api/availability?listingId=${encodeURIComponent(listing.id)}`),
      load<PaymentMethods>("/api/payments/methods"),
    ])
      .then(([ranges, available]) => {
        setUnavailable(ranges);
        setMethods(available);
      })
      .catch(() => setError(t.loadError));
  }, [listing.id, t.loadError]);

  const providers = methods ? (["transfer", "stripe", "paypal", "revolut"] as const).filter((p) => methods[p]) : [];
  const provider = chosen ?? providers[0];
  const providerLabels = { transfer: t.payWithTransfer, stripe: t.payWithStripe, paypal: t.payWithPaypal, revolut: t.payWithRevolut };
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const price = quote(listing, nights);
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);

  /** Traduit le code d'erreur renvoyé par le serveur. */
  function message(code?: string) {
    if (code === "minNights") return t.minNights.replace("{min}", String(listing.minNights));
    return code && code in t ? t[code as keyof typeof t] : t.serverError;
  }

  async function post(url: string, body: unknown) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.code);
    return data;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!checkIn || !checkOut) return setError(t.invalidDates);
    if (nights < listing.minNights) return setError(message("minNights"));
    if (!provider) return setError(t.paymentUnavailable);

    setError(null);
    setLoading(true);
    try {
      const { bookingId } = await post("/api/bookings", {
        ...form,
        guests: Number(form.guests),
        listingId: listing.id,
        checkIn,
        checkOut,
        locale,
        provider,
      });
      if (provider === "transfer") {
        router.push(`/${locale}/booking/success?booking=${bookingId}`);
        return;
      }
      const payment = await post(`/api/payments/${provider}/create`, { bookingId });
      if (provider !== "revolut") {
        window.location.href = payment.url;
        return;
      }
      const host = payment.mode === "live" ? "merchant" : "sandbox-merchant";
      await loadScript(`https://${host}.revolut.com/embed.js`);
      if (!window.RevolutCheckout) throw new Error("paymentUnavailable");
      const checkout = await window.RevolutCheckout(payment.publicId, payment.mode);
      checkout.redirect({
        successCallback: () =>
          router.push(`/${locale}/booking/success?booking=${bookingId}&order=${payment.orderId}`),
        cancelCallback: () => router.push(`/${locale}/booking/cancel?booking=${bookingId}`),
      });
    } catch (err) {
      setError(message(err instanceof Error ? err.message : undefined));
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-10 text-center">
        <p className="mb-2">
          {listing.type === "whole-house" ? dict.home.wholeHouseBadge : dict.home.roomBadge}
        </p>
        <h2 className="text-4xl md:text-5xl">{listing.name[locale]}</h2>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
        <div>
          <p className="mb-6">{dict.booking.selectDates}</p>
          <Calendar
            locale={locale}
            unavailable={unavailable ?? []}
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
              previous: dict.calendar.previous,
              next: dict.calendar.next,
            }}
          />
        </div>

        <form onSubmit={handleSubmit} className="h-fit rounded-photo border border-ink/35 p-5 md:p-8">
          <div className="mb-6 grid grid-cols-2 gap-4">
            <div>
              <p className="mb-1">{t.checkin}</p>
              <p className="text-xl font-light">{formatDate(checkIn, locale)}</p>
            </div>
            <div>
              <p className="mb-1">{t.checkout}</p>
              <p className="text-xl font-light">{formatDate(checkOut, locale)}</p>
            </div>
          </div>

          {nights > 0 && (
            <div className="mb-6 space-y-1.5 border-y border-ink/35 py-4">
              <Row label={`${t.pricePerNight} × ${nights}`} value={money(nights * listing.pricePerNight)} />
              <Row label={t.cleaningFee} value={money(listing.cleaningFee)} />
              <Row label={t.total} value={money(price.total)} />
              <Row label={t.deposit} value={money(price.deposit)} bold />
              <Row label={t.remaining} value={money(price.balance)} />
            </div>
          )}

          {methods && providers.length === 0 ? (
            <div>
              <p className="mb-6">{t.soon}</p>
              <Link href={`/${locale}/contact`} className="block rounded-full bg-black py-4 text-center text-white hover:bg-graphite">
                {t.contactUs}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <Field label={t.guests}>
                <input name="guests" type="number" required min={1} max={listing.capacity} defaultValue={Math.min(2, listing.capacity)} className="field mt-1.5" />
              </Field>
              <Field label={t.name}>
                <input name="customerName" required minLength={2} maxLength={120} autoComplete="name" className="field mt-1.5" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t.email}>
                  <input name="customerEmail" type="email" required autoComplete="email" className="field mt-1.5" />
                </Field>
                <Field label={t.phone}>
                  <input name="customerPhone" type="tel" required minLength={5} maxLength={40} autoComplete="tel" className="field mt-1.5" />
                </Field>
              </div>
              <Field label={t.message}>
                <textarea name="message" rows={3} maxLength={2000} className="field mt-1.5" />
              </Field>
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />

              {providers.length > 0 && (
                <div>
                  <p className="mb-2">{t.paymentMethod}</p>
                  <div className="flex flex-col gap-2">
                    {providers.map((p) => (
                      <PaymentOption key={p} selected={provider === p} onClick={() => setChosen(p)}>
                        {providerLabels[p]}
                      </PaymentOption>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 text-sm">
                <input id="terms" type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-black" />
                <p>
                  <label htmlFor="terms">{t.terms}</label>{" "}
                  <Link href={`/${locale}/legal`} target="_blank" className="underline">{t.termsLink}</Link>.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || !methods || !unavailable}
                className="w-full rounded-full bg-black py-4 text-white transition-colors hover:bg-graphite disabled:opacity-60"
              >
                {loading ? t.processing : provider === "transfer" ? t.transferSubmit : nights > 0 ? t.paySubmit.replace("{amount}", money(price.deposit)) : t.submit}
              </button>
              <p className="text-center text-sm">{provider === "transfer" ? t.transferInfo : t.holdInfo}</p>
            </div>
          )}
          {error && <p className="mt-4 text-error" role="alert">{error}</p>}
        </form>
      </div>
    </div>
  );
}

function formatDate(iso: string | null, locale: Locale) {
  if (!iso) return "—";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, { dateStyle: "medium", timeZone: "UTC" });
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${bold ? "font-semibold" : ""}`}>
      <span>{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span>{label}</span>
      {children}
    </label>
  );
}

function PaymentOption({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`text-left rounded-[10px] px-4 py-3 border transition-colors ${
        selected ? "border-black bg-black text-white" : "border-ink/45 hover:border-black"
      }`}
    >
      {children}
    </button>
  );
}
