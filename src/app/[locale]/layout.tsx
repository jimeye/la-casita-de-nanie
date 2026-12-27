import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/locales";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getGallery, getListings, getVilla } from "@/lib/data";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LangSync from "@/components/LangSync";
import Effects from "@/components/Effects";
import WhatsAppPopup from "@/components/WhatsAppPopup";
import { realPhone } from "@/lib/todo";
import Loader from "@/components/Loader";

export function generateStaticParams() {
  return [{ locale: "fr" }, { locale: "en" }, { locale: "es" }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const [villa, listings, gallery] = await Promise.all([getVilla(), getListings(), getGallery()]);
  const { contactEmail, contactPhone, instagram, facebook } = villa;
  const contact = { contactEmail, contactPhone, instagram, facebook };

  return (
    <>
      <a
        href="#content"
        className="fixed left-4 top-4 z-[80] -translate-y-24 rounded-full bg-black px-5 py-3 text-white focus:translate-y-0"
      >
        {dict.nav.skip}
      </a>
      <Loader />
      <LangSync locale={locale} />
      <Header
        locale={locale}
        dict={dict}
        villa={contact}
        images={[...gallery].sort((a, b) => a.order - b.order).slice(0, 8)}
      />
      <main id="content" className="site-main">{children}</main>
      <Footer
        locale={locale}
        dict={dict}
        villa={contact}
        listings={[...listings].sort((a, b) => a.order - b.order)}
      />
      {realPhone(contactPhone) && <WhatsAppPopup phone={contactPhone} t={dict.chat} />}
      <Effects />
    </>
  );
}
