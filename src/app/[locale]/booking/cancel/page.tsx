import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import Kicker from "@/components/Kicker";

export default async function BookingCancelPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const dict = getDictionary(l);

  return (
    <div className="mx-auto max-w-lg px-5 py-28 text-center">
      <Kicker>La Casita de Nanie</Kicker>
      <h1 className="text-3xl font-serif mb-4">{dict.cancel.title}</h1>
      <p className="text-ink/70 mb-10">{dict.cancel.text}</p>
      <Link href={`/${l}/booking`} className="inline-block rounded-full bg-terracotta text-white px-8 py-3 text-sm hover:bg-terracotta-dark transition-colors">
        {dict.cancel.retry}
      </Link>
    </div>
  );
}
