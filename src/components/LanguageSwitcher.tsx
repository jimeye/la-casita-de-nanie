"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n/locales";

export default function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const rest = usePathname().split("/").slice(2).join("/");

  return (
    <nav aria-label={label} className="flex items-center text-xs font-extrabold">
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest ? `/${rest}` : ""}`}
          hrefLang={l}
          aria-current={l === locale ? "true" : undefined}
          className={`flex size-9 items-center justify-center rounded-full uppercase transition-colors hover:bg-white/20 ${
            l === locale ? "bg-white/15" : ""
          }`}
        >
          {l}
        </Link>
      ))}
    </nav>
  );
}
