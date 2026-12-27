import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import { releaseHold } from "@/lib/bookings";
import PageHeading from "@/components/PageHeading";

export const metadata: Metadata = { robots: { index: false } };

export default async function BookingCancelPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ booking?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const dict = getDictionary(l);
  const { booking } = await searchParams;
  if (booking) await releaseHold(booking);

  return (
    <div className="mx-auto max-w-4xl pb-28 text-center">
      <PageHeading title={dict.cancel.title} intro={dict.cancel.text} />
      <Link href={`/${l}/booking`} className="inline-block rounded-full bg-terracotta text-white px-10 py-4 hover:bg-terracotta-dark transition-colors">
        {dict.cancel.retry}
      </Link>
    </div>
  );
}
