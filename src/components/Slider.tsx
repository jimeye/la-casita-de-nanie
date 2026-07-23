"use client";
import { useEffect, useState, useCallback } from "react";
import Image from "next/image";

type SlideImage = { url: string; alt: string };

export default function Slider({
  images,
  overlay,
  controls = true,
  dots = true,
  autoPlayMs = 5000,
  aspectClassName = "aspect-[16/9]",
}: {
  images: SlideImage[];
  overlay?: React.ReactNode;
  controls?: boolean;
  dots?: boolean;
  autoPlayMs?: number;
  aspectClassName?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setIndex((i) => (i + 1) % images.length), [images.length]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (paused || images.length <= 1) return;
    const timer = setInterval(next, autoPlayMs);
    return () => clearInterval(timer);
  }, [paused, next, autoPlayMs, images.length]);

  if (images.length === 0) return null;

  return (
    <div
      className={`relative w-full overflow-hidden ${aspectClassName}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="flex h-full transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {images.map((img, i) => (
          <div key={i} className="relative h-full w-full flex-shrink-0">
            <Image src={img.url} alt={img.alt} fill priority={i === 0} className="object-cover" />
          </div>
        ))}
      </div>

      {overlay}

      {controls && images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Précédent"
            onClick={prev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-ink transition-colors"
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Suivant"
            onClick={next}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-ink transition-colors"
          >
            →
          </button>
        </>
      )}

      {dots && images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              aria-label={`Aller à l'image ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`w-2 h-2 rounded-full transition-colors ${i === index ? "bg-white" : "bg-white/40"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
