import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Listing } from "@/lib/data-types";
import ContactLines, { type ContactInfo } from "./ContactLines";

export default function Footer({
  locale,
  dict,
  villa,
  listings,
}: {
  locale: Locale;
  dict: Dictionary;
  villa: ContactInfo;
  listings: Listing[];
}) {
  const links = [
    { href: "/gallery", label: dict.nav.gallery },
    { href: "/booking", label: dict.nav.booking },
    { href: "/contact", label: dict.nav.contact },
    { href: "/legal", label: dict.footer.legal },
    { href: "/privacy", label: dict.footer.privacy },
  ];
  return (
    <footer className="site-footer flex min-h-svh flex-col justify-between overflow-hidden bg-black px-5 pb-6 pt-24 text-white md:px-10 md:pt-32">
      <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.3fr_1.2fr_1fr_auto]">
        <ContactLines villa={villa} locale={locale} dict={dict} />
        <div>
          <p className="mb-3 text-sm text-white/60">{dict.contact.stays}</p>
          <ul className="flex flex-col items-start gap-2.5">
            {listings.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/${locale}/rooms/${l.id}`}
                  className="inline-block rounded-full border border-white px-4 py-1.5 text-sm transition-colors hover:bg-white hover:text-black"
                >
                  {l.name[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <Link href={`/${locale}${l.href}`} className="inline-block py-1 hover:underline">{l.label}</Link>
            </li>
          ))}
        </ul>
        <p className="font-serif text-4xl" aria-hidden="true">( ibiza )</p>
      </div>

      <div className="fade-x my-6 overflow-hidden" aria-hidden="true">
        <div className="marquee-x flex whitespace-nowrap text-[clamp(6rem,19vw,17rem)] leading-[1.25]">
          {[0, 1].map((i) => (
            <p key={i} className="pr-[0.25em]">
              <span className="font-bold tracking-[-0.05em]">casita</span>{" "}
              <span className="font-serif italic">de nanie</span>
            </p>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-4 pb-16 text-sm md:flex-row">
        <p>© {new Date().getFullYear()} La Casita de Nanie. {dict.footer.rights}.</p>
        <a
          href="https://jjf-studio.agency"
          target="_blank"
          rel="noopener"
          className="rounded-full border border-white/30 px-5 py-2.5 transition-colors hover:bg-white hover:text-black"
        >
          Webdesign by JJF Creative Studio
        </a>
      </div>
    </footer>
  );
}
