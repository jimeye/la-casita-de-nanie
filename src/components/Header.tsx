"use client";
import { useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [open, setOpen] = useState(false);

  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/gallery`, label: dict.nav.gallery },
    { href: `/${locale}/booking`, label: dict.nav.booking },
  ];

  return (
    <header className="sticky top-0 z-40 bg-sand/90 backdrop-blur border-b border-sand-dark">
      <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
        <Link href={`/${locale}`} className="font-serif text-lg tracking-wide text-terracotta">
          La Casita de Nanie
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-ink/80 hover:text-terracotta transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <LanguageSwitcher locale={locale} />
          <Link
            href={`/${locale}/booking`}
            className="rounded-full bg-terracotta text-white px-5 py-2 text-sm font-medium hover:bg-terracotta-dark transition-colors"
          >
            {dict.nav.booking}
          </Link>
        </div>

        <button
          aria-label="Menu"
          className="md:hidden text-ink"
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-sand-dark bg-sand px-5 py-4 flex flex-col gap-4">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-ink/80">
              {l.label}
            </Link>
          ))}
          <LanguageSwitcher locale={locale} />
        </div>
      )}
    </header>
  );
}
