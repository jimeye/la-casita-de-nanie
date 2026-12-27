"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { GalleryImage } from "@/lib/data-types";
import LanguageSwitcher from "./LanguageSwitcher";
import ContactLines, { type ContactInfo } from "./ContactLines";
import Photo from "./Photo";

export default function Header({
  locale,
  dict,
  villa,
  images,
}: {
  locale: Locale;
  dict: Dictionary;
  villa: ContactInfo;
  images: GalleryImage[];
}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/rooms`, label: dict.nav.rooms },
    { href: `/${locale}/gallery`, label: dict.nav.gallery },
    { href: `/${locale}/booking`, label: dict.nav.booking },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];
  const isCurrent = (href: string) =>
    href === `/${locale}` ? pathname === href : pathname.startsWith(href);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const behind = document.querySelectorAll<HTMLElement>(".site-main, .site-footer");
    root.dataset.menu = "open";
    root.style.overflow = "hidden";
    behind.forEach((el) => (el.inert = true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      delete root.dataset.menu;
      root.style.overflow = "";
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex h-[100px] items-center justify-between px-5 text-white mix-blend-difference md:px-10">
        <Link
          href={`/${locale}`}
          onClick={close}
          aria-label="La Casita de Nanie"
          className="pointer-events-auto relative text-[2rem] font-bold leading-none tracking-[-2px] md:text-[43px]"
        >
          casita.
          <span className="absolute left-full top-0 ml-1 -mt-1 whitespace-nowrap text-[11px] font-normal tracking-wide">
            ( nanie )
          </span>
        </Link>
        <div className="pointer-events-auto flex items-center gap-3 md:gap-6">
          <LanguageSwitcher locale={locale} label={dict.nav.language} />
          <button
            ref={toggle}
            type="button"
            aria-label={open ? dict.nav.closeMenu : dict.nav.menu}
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((v) => !v)}
            className="relative h-11 w-11 md:w-14"
          >
            {[-9, 0, 9].map((y) => (
              <span
                key={y}
                className="absolute inset-x-0 top-1/2 h-px bg-white transition-[rotate,translate,opacity] duration-500"
                style={
                  open
                    ? { rotate: y < 0 ? "45deg" : "-45deg", opacity: y === 0 ? 0 : 1 }
                    : { translate: `0 ${y}px` }
                }
              />
            ))}
          </button>
        </div>
      </header>

      <div id="menu" className="menu fixed inset-0 z-50 overflow-y-auto bg-black text-white" data-open={open} inert={!open}>
        <div className="grid min-h-full gap-10 px-5 pb-10 pt-32 md:grid-cols-2 md:items-center md:px-10 lg:grid-cols-[1.4fr_1fr_1fr] lg:py-0">
          <nav aria-label={dict.nav.main}>
            <ul>
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={close}
                    aria-current={isCurrent(l.href) ? "page" : undefined}
                    className="inline-block font-serif text-[clamp(3rem,min(12vh,7vw),6rem)] uppercase leading-[1.05] transition-[translate,opacity] duration-500 hover:translate-x-4 aria-[current=page]:italic max-md:text-[3.2rem]"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="fade-y hidden h-screen overflow-hidden lg:block" aria-hidden="true">
            <div className="marquee-y">
              {[...images, ...images].map((img, i) => (
                <div key={i} className="pb-6">
                  <div className="relative mx-auto aspect-[5/4] max-w-[272px] overflow-hidden rounded-[56px]">
                    <Photo src={img.url} alt="" locale={locale} sizes="272px" label={false} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="text-lg lg:pl-10">
            <ContactLines villa={villa} locale={locale} dict={dict} />
            <p className="mt-10 font-serif text-5xl" aria-hidden="true">( ibiza )</p>
            <div className="mt-8 flex flex-col items-start text-base">
              <Link href={`/${locale}/legal`} onClick={close} className="py-1 hover:underline">{dict.footer.legal}</Link>
              <Link href={`/${locale}/privacy`} onClick={close} className="py-1 hover:underline">{dict.footer.privacy}</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
