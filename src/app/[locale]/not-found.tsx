"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import PageHeading from "@/components/PageHeading";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { defaultLocale, isLocale } from "@/lib/i18n/locales";

export default function NotFound() {
  const segment = usePathname().split("/")[1];
  const locale = isLocale(segment) ? segment : defaultLocale;
  const dict = getDictionary(locale);
  return (
    <div className="pb-28 text-center">
      <PageHeading title={dict.notFound.title} intro={dict.notFound.text} />
      <Link href={`/${locale}`} className="inline-block rounded-full bg-black px-10 py-4 text-white">{dict.success.backHome}</Link>
    </div>
  );
}
