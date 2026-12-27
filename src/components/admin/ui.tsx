"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Booking } from "@/lib/data-types";
import { holdsDates } from "@/lib/availability";

/** Appel d'une route admin. Lève une erreur lisible si rien n'a été enregistré. */
export async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const isFile = body instanceof Blob;
  const res = await fetch(url, {
    method,
    cache: "no-store",
    headers: body && !isFile ? { "Content-Type": "application/json" } : undefined,
    body: isFile ? body : body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new Error("Connexion impossible. Vérifiez votre réseau.");
  });
  if (res.status === 401) window.location.href = "/admin/login";
  const json = await res.json().catch(() => null);
  if (!json?.ok) throw new Error(json?.error ?? "Erreur serveur");
  return json.data;
}

export function useLoad<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(
    () => api<T>(url).then(setData, (e: Error) => setError(e.message)),
    [url]
  );
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, setData, error, reload };
}

type Status = { kind: "busy" | "ok" | "error"; text: string } | null;

/** Exécute une action et affiche son résultat. Renvoie undefined en cas d'échec. */
export function useAction() {
  const [status, setStatus] = useState<Status>(null);
  const run = async <T,>(action: () => Promise<T>, done = "Enregistré"): Promise<T | undefined> => {
    setStatus({ kind: "busy", text: "Enregistrement…" });
    try {
      const result = await action();
      setStatus({ kind: "ok", text: done });
      return result;
    } catch (e) {
      setStatus({ kind: "error", text: e instanceof Error ? e.message : "Erreur" });
    }
  };
  return { status, run, busy: status?.kind === "busy", clear: () => setStatus(null) };
}

export function StatusLine({ status }: { status: Status }) {
  return (
    <p role="status" className={`min-h-6 text-sm ${status?.kind === "error" ? "font-semibold text-error" : ""}`}>
      {status?.text}
    </p>
  );
}

export function SaveBar({ status, children }: { status: Status; children: React.ReactNode }) {
  return (
    <div className="sticky bottom-4 z-20 flex items-center gap-4 rounded-full bg-white p-2 pr-6 shadow-lg">
      {children}
      <StatusLine status={status} />
    </div>
  );
}

export function Loading({ error }: { error: string | null }) {
  return error ? <p role="alert" className="font-semibold text-error">{error}</p> : <p>Chargement…</p>;
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-5xl [-webkit-text-stroke:0.02em_currentColor] md:text-6xl">{title}</h1>
      {children}
    </div>
  );
}

export const primary =
  "rounded-full bg-black px-6 py-3 text-white transition-colors hover:bg-graphite disabled:opacity-50";
export const secondary =
  "rounded-full border border-ink/45 px-5 py-2.5 transition-colors hover:bg-black hover:text-white disabled:opacity-50";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-stone">{hint}</span>}
    </label>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  min = 0,
  step,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  step?: string;
}) {
  return (
    <Field label={label}>
      <input
        type="number"
        className="field"
        min={min}
        step={step}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
    </Field>
  );
}

export function Panel({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="mb-6 rounded-photo bg-white p-5 md:p-7">
      {title && <h2 className="mb-5 font-sans text-lg font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto max-h-[92svh] w-[min(640px,94vw)] overflow-y-auto rounded-photo bg-sand text-ink backdrop:bg-black/60"
    >
      <div className="p-5 md:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 className="text-4xl">{title}</h2>
          <button type="button" onClick={() => ref.current?.close()} className="underline">
            Fermer
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export const formatDate = (iso: string, withYear = true) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    ...(withYear && { year: "numeric" }),
    timeZone: "UTC",
  });

export const formatMoney = (n: number, currency = "EUR") =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency }).format(n);

/** État d'une réservation, en un mot. */
export function bookingState(b: Booking): { label: string; className: string } {
  if (b.needsReview) return { label: "À vérifier", className: "bg-error text-white" };
  if (b.status === "cancelled") return { label: "Annulée", className: "border border-ink/45 line-through" };
  if (b.status === "confirmed")
    return b.paymentStatus === "paid"
      ? { label: "Confirmée", className: "bg-black text-white" }
      : { label: "Confirmée, acompte à recevoir", className: "border border-black" };
  if (b.paymentProvider === "transfer")
    return holdsDates(b)
      ? { label: "Virement attendu", className: "bg-sand-dark" }
      : { label: "Virement non reçu, dates libérées", className: "border border-error text-error" };
  return holdsDates(b)
    ? { label: "Paiement en cours", className: "bg-sand-dark" }
    : { label: "Abandonnée", className: "border border-ink/45" };
}

export function Badge({ booking }: { booking: Booking }) {
  const { label, className } = bookingState(booking);
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs ${className}`}>{label}</span>;
}
