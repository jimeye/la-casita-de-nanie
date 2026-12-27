"use client";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { whatsappUrl } from "@/lib/todo";

/** Bouton fixe qui ouvre une petite fenêtre : le message écrit part dans WhatsApp, directement chez Nanie. */
export default function WhatsAppPopup({ phone, t }: { phone: string; t: Dictionary["chat"] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    field.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = field.current?.value.trim() || t.hello;
    window.open(`${whatsappUrl(phone)}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    setOpen(false);
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 text-ink md:bottom-6 md:right-6">
      {open && (
        <section
          id="chat-nanie"
          aria-label={t.title}
          className="max-h-[calc(100svh-7rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-photo border border-ink/35 bg-sand p-5 shadow-xl"
        >
          <p className="mb-2 font-serif text-4xl [-webkit-text-stroke:0.02em_currentColor]">{t.title}</p>
          <p className="mb-4">{t.intro}</p>
          <form onSubmit={send}>
            <label className="block">
              <span className="mb-1.5 block text-sm">{t.message}</span>
              <textarea ref={field} rows={3} maxLength={1000} placeholder={t.hello} className="field" />
            </label>
            <button
              type="submit"
              className="mt-3 w-full rounded-full bg-whatsapp px-6 py-3.5 font-semibold text-black transition-opacity hover:opacity-85"
            >
              {t.send}
            </button>
          </form>
        </section>
      )}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="chat-nanie"
        onClick={() => setOpen(!open)}
        className="rounded-full border border-white/40 bg-black px-6 py-3.5 text-white shadow-lg transition-colors hover:bg-graphite"
      >
        {open ? t.close : t.open}
      </button>
    </div>
  );
}
