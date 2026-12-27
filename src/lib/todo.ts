import type { Locale } from "./i18n/locales";

const prefix: Record<Locale, string> = {
  fr: "À fournir :",
  en: "To be provided:",
  es: "Por facilitar:",
};

/** Emplacement visible pour une information que le client n'a pas encore donnée. */
export function todo(locale: Locale, what: string) {
  return `[${prefix[locale]} ${what}]`;
}

/** Le numéro livré par défaut (+34 600 000 000) n'est pas un vrai numéro. */
export function realPhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 && !/0{6,}/.test(digits) ? phone : null;
}

export function whatsappUrl(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}

export function isPlaceholderImage(url: string) {
  return url.startsWith("/images/placeholder-") || url === "/images/hero.svg";
}
