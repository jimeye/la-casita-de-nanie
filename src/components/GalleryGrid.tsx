"use client";
import { useState } from "react";
import Image from "next/image";
import type { GalleryImage } from "@/lib/data-types";

export default function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState<GalleryImage | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {images.map((img) => (
          <button
            key={img.id}
            onClick={() => setActive(img)}
            className="relative aspect-[4/3] rounded-xl overflow-hidden group"
          >
            <Image
              src={img.url}
              alt={img.alt}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 bg-ink/90 flex items-center justify-center p-6"
          onClick={() => setActive(null)}
        >
          <div className="relative w-full max-w-3xl aspect-[4/3]">
            <Image src={active.url} alt={active.alt} fill className="object-contain" />
          </div>
        </div>
      )}
    </>
  );
}
