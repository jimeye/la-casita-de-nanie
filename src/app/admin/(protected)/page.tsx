import Link from "next/link";
import { getBookings } from "@/lib/data";

export default async function AdminDashboard() {
  const bookings = await getBookings();
  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const pending = bookings.filter((b) => b.status === "pending");
  const revenue = confirmed.reduce((sum, b) => sum + b.depositAmount, 0);

  return (
    <div>
      <h1 className="text-2xl font-serif mb-8">Vue d&apos;ensemble</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <Stat label="Réservations confirmées" value={confirmed.length} />
        <Stat label="En attente" value={pending.length} />
        <Stat label="Acomptes encaissés" value={`${revenue.toFixed(2)} €`} />
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <Link href="/admin/bookings" className="underline text-terracotta">Voir toutes les réservations →</Link>
        <Link href="/admin/villa" className="underline text-terracotta">Modifier la fiche villa →</Link>
        <Link href="/admin/gallery" className="underline text-terracotta">Gérer la galerie →</Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-black/10 bg-white p-6">
      <p className="text-2xl font-serif text-terracotta">{value}</p>
      <p className="text-xs uppercase tracking-wide text-ink/50 mt-1">{label}</p>
    </div>
  );
}
