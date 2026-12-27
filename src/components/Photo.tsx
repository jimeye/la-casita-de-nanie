import Image from "next/image";
import type { Locale } from "@/lib/i18n/locales";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isPlaceholderImage, todo } from "@/lib/todo";

/** Image qui remplit son parent (relatif, proportions fixes). Signale les photos encore à fournir. */
export default function Photo({
  src,
  alt,
  locale,
  sizes,
  priority = false,
  label = true,
  className = "",
}: {
  src: string;
  alt: string;
  locale: Locale;
  sizes: string;
  priority?: boolean;
  label?: boolean;
  className?: string;
}) {
  return (
    <>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={!src.startsWith("/")}
        className={`object-cover ${className}`}
      />
      {label && isPlaceholderImage(src) && (
        <span className="absolute inset-x-3 bottom-3 rounded-full bg-black/75 px-3 py-1.5 text-center text-xs text-white">
          {todo(locale, `${getDictionary(locale).todo.photo} « ${alt} »`)}
        </span>
      )}
    </>
  );
}
