import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export default function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="bg-ink text-sand-dark mt-24">
      <div className="mx-auto max-w-6xl px-5 py-12 flex flex-col md:flex-row md:justify-between gap-8">
        <div>
          <p className="font-serif text-lg text-white">La Casita de Nanie</p>
          <p className="text-sm text-sand-dark/70 mt-2 max-w-sm">Ibiza, Islas Baleares, España</p>
        </div>
        <div className="flex gap-10 text-sm">
          <Link href={`/${locale}/gallery`} className="hover:text-white transition-colors">
            {dict.nav.gallery}
          </Link>
          <Link href={`/${locale}/booking`} className="hover:text-white transition-colors">
            {dict.nav.booking}
          </Link>
          <Link href={`/${locale}/legal`} className="hover:text-white transition-colors">
            {dict.footer.legal}
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-sand-dark/50 space-y-1">
        <p>© {new Date().getFullYear()} La Casita de Nanie — {dict.footer.rights}</p>
        <p>
          <a
            href="https://jjf-studio.agency/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            Webdesign by JJF Creative Studio
          </a>
        </p>
      </div>
    </footer>
  );
}
