"use client";
import { useRef, useState } from "react";
import type { GalleryImage, Listing } from "@/lib/data-types";
import type { Locale } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import Photo from "./Photo";

/** Grille 3 colonnes avec onglets (maison + séjours ayant leurs photos) et visionneuse. */
export default function GalleryGrid({
  images,
  listings,
  locale,
  dict,
  limit,
}: {
  images: GalleryImage[];
  listings: Listing[];
  locale: Locale;
  dict: Dictionary;
  limit?: number;
}) {
  const tabs = [
    { id: "", label: dict.lightbox.all },
    ...listings.map((l) => ({ id: l.id, label: l.name[locale] })),
  ].filter((t) => images.some((img) => (img.listingId ?? "") === t.id));
  const [tab, setTab] = useState(tabs[0]?.id ?? "");
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = images.filter((img) => (img.listingId ?? "") === tab).slice(0, limit);
  const current = shown[active];
  const step = (d: number) => setActive((i) => (i + d + shown.length) % shown.length);

  return (
    <>
      {tabs.length > 1 && (
        <div className="mb-10 flex flex-wrap gap-x-8 gap-y-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === tab}
              onClick={() => {
                setTab(t.id);
                setActive(0);
              }}
              className="border-b border-transparent pb-3 font-serif text-2xl aria-pressed:border-current aria-pressed:italic md:text-3xl"
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      <ul className="grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-12">
        {shown.map((img, i) => (
          <li key={img.id}>
            <button
              type="button"
              aria-label={`${dict.lightbox.open} : ${img.alt}`}
              onClick={() => {
                setActive(i);
                dialog.current?.showModal();
              }}
              className="group relative block aspect-[3/4] w-full overflow-hidden rounded-photo"
            >
              <Photo
                src={img.url}
                alt={img.alt}
                locale={locale}
                sizes="(min-width: 768px) 30vw, 46vw"
                className="transition-transform duration-1000 ease-out-soft group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={dict.lightbox.dialog}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        className="m-auto h-[92svh] w-[94vw] max-w-6xl overflow-hidden rounded-photo bg-black text-white backdrop:bg-black/85"
      >
        {current && (
          <div className="flex h-full flex-col p-4">
            <div className="relative flex-1">
              <Photo src={current.url} alt={current.alt} locale={locale} sizes="94vw" className="!object-contain" />
            </div>
            <div className="flex items-center justify-between gap-4 pt-4">
              <button type="button" aria-label={dict.lightbox.previous} onClick={() => step(-1)} className="size-11 rounded-full border border-white/50">←</button>
              <button type="button" onClick={() => dialog.current?.close()} className="rounded-full border border-white/50 px-6 py-2.5">{dict.common.close}</button>
              <button type="button" aria-label={dict.lightbox.next} onClick={() => step(1)} className="size-11 rounded-full border border-white/50">→</button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
