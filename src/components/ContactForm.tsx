"use client";
import { useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export default function ContactForm({ locale, dict, email }: { locale: Locale; dict: Dictionary; email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const t = dict.contact;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block">{t.name}</span>
        <input name="name" required minLength={2} maxLength={120} autoComplete="name" className="field" />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block">{t.email}</span>
          <input name="email" type="email" required autoComplete="email" className="field" />
        </label>
        <label className="block">
          <span className="mb-1.5 block">{t.phone}</span>
          <input name="phone" type="tel" maxLength={40} autoComplete="tel" className="field" />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block">{t.message}</span>
        <textarea name="message" required minLength={5} maxLength={3000} rows={6} className="field" />
      </label>
      {/* Piège à robots : invisible et hors du parcours clavier */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      <div className="flex items-start gap-3 text-sm">
        <input id="consent" type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-black" />
        <p>
          <label htmlFor="consent">{t.consent}</label>{" "}
          <Link href={`/${locale}/privacy`} className="underline">{dict.footer.privacy}</Link>
        </p>
      </div>
      <button
        type="submit"
        disabled={state === "sending"}
        className="w-full rounded-full bg-black px-6 py-4 text-white transition-colors hover:bg-graphite disabled:opacity-60"
      >
        {state === "sending" ? t.sending : t.send}
      </button>
      <div role="status">
        {state === "sent" && <p>{t.sent}</p>}
        {state === "error" && (
          <p className="text-error">{t.error} <a className="underline" href={`mailto:${email}`}>{email}</a>.</p>
        )}
      </div>
    </form>
  );
}
