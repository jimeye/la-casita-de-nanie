import type { Locale } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { VillaData } from "@/lib/data-types";
import { realPhone, todo } from "@/lib/todo";
import WhatsAppButton from "./WhatsAppButton";

export type ContactInfo = Pick<VillaData, "contactEmail" | "contactPhone" | "instagram" | "facebook">;

/** Coordonnées sur fond noir : pied de page et menu. */
export default function ContactLines({ villa, locale, dict }: { villa: ContactInfo; locale: Locale; dict: Dictionary }) {
  const phone = realPhone(villa.contactPhone);
  const socials = [
    { name: "instagram", url: villa.instagram, missing: dict.todo.instagram },
    { name: "facebook", url: villa.facebook, missing: dict.todo.facebook },
  ];
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-white/60">{dict.contact.mail}</p>
        <a href={`mailto:${villa.contactEmail}`} className="break-all hover:underline">{villa.contactEmail}</a>
      </div>
      <div>
        <p className="text-sm text-white/60">{dict.contact.tel}</p>
        {phone ? (
          <>
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="mb-3 block hover:underline">{phone}</a>
            <WhatsAppButton phone={phone} label={dict.contact.whatsapp} small />
          </>
        ) : (
          <p>{todo(locale, dict.todo.phone)}</p>
        )}
      </div>
      <div>
        <p className="text-sm text-white/60">{dict.contact.social}</p>
        {socials.map((s) =>
          s.url ? (
            <a key={s.name} href={s.url} target="_blank" rel="noopener" className="block py-0.5 hover:underline">{s.name}</a>
          ) : (
            <p key={s.name} className="py-0.5">{todo(locale, s.missing)}</p>
          )
        )}
      </div>
    </div>
  );
}
