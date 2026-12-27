import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVilla } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/locales";
import { pageMeta } from "@/lib/seo";
import { realPhone, todo } from "@/lib/todo";
import ContactForm from "@/components/ContactForm";
import PageHeading from "@/components/PageHeading";
import WhatsAppButton from "@/components/WhatsAppButton";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return pageMeta(locale, "/contact", dict.nav.contact, dict.meta.contact);
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const villa = await getVilla();
  const phone = realPhone(villa.contactPhone);

  return (
    <div className="pb-28">
      <PageHeading title={dict.titles.contact} intro={dict.contact.intro} />
      <div className="mx-auto max-w-2xl px-5">
        <ContactForm locale={locale} dict={dict} email={villa.contactEmail} />
        <p className="py-5 text-center">{dict.contact.or}</p>
        {phone ? (
          <WhatsAppButton phone={phone} label={dict.contact.whatsapp} />
        ) : (
          <p className="text-center">{todo(locale, `${dict.todo.phone} / WhatsApp`)}</p>
        )}
      </div>
      <section className="px-5 pt-28 md:px-10">
        <h2 className="title-lg">{dict.titles.where}</h2>
        <p className="mb-8 mt-4 text-lg font-light">{villa.address}. {dict.contact.approx}</p>
        <div className="aspect-square overflow-hidden rounded-photo md:aspect-[16/7]">
          <iframe
            title={dict.contact.map}
            className="h-full w-full border-0 grayscale"
            loading="lazy"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${villa.lng - 0.05}%2C${villa.lat - 0.03}%2C${villa.lng + 0.05}%2C${villa.lat + 0.03}&layer=mapnik&marker=${villa.lat}%2C${villa.lng}`}
          />
        </div>
      </section>
    </div>
  );
}
