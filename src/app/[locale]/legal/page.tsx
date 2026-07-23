import { getVilla } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n/locales";
import { notFound } from "next/navigation";
import Kicker from "@/components/Kicker";

export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const dict = getDictionary(l);
  const villa = await getVilla();

  return (
    <div className="mx-auto max-w-2xl px-5 py-20">
      <div className="text-center mb-12">
        <Kicker>La Casita de Nanie</Kicker>
        <h1 className="text-3xl font-serif">{dict.footer.legal}</h1>
      </div>
      <div className="prose-sm text-sm text-ink/70 space-y-4">
        <p>La Casita de Nanie — {villa.address}</p>
        <p>{dict.footer.contact}: {villa.contactEmail} — {villa.contactPhone}</p>
        <p>
          Les réservations effectuées sur ce site sont soumises au paiement d&apos;un acompte de{" "}
          {villa.depositPercent}% du montant total du séjour. Le solde est réglé directement sur place.
        </p>
      </div>
    </div>
  );
}
