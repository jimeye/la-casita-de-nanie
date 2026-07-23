"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n/locales";

const labels: Record<Locale, string> = { fr: "FR", en: "EN", es: "ES" };

export default function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const rest = pathname.split("/").slice(2).join("/");

  return (
    <div className="flex items-center gap-1 text-sm">
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}/${rest}`}
          className={`px-2 py-1 rounded-full transition-colors ${
            l === locale
              ? "bg-terracotta text-white"
              : "text-ink/70 hover:bg-sand-dark"
          }`}
        >
          {labels[l]}
        </Link>
      ))}
    </div>
  );
}
