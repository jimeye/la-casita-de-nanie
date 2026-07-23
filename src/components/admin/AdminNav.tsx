"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/admin", label: "Vue d'ensemble" },
  { href: "/admin/villa", label: "Villa" },
  { href: "/admin/rooms", label: "Chambres" },
  { href: "/admin/gallery", label: "Galerie" },
  { href: "/admin/bookings", label: "Réservations" },
  { href: "/admin/blocked-dates", label: "Disponibilités" },
  { href: "/admin/settings", label: "Paiements" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="border-b border-black/10 bg-white">
      <div className="mx-auto max-w-5xl px-5 h-16 flex items-center justify-between">
        <p className="font-serif text-lg text-terracotta">La Casita de Nanie — Admin</p>
        <button onClick={logout} className="text-sm text-ink/60 hover:text-terracotta">
          Se déconnecter
        </button>
      </div>
      <nav className="mx-auto max-w-5xl px-5 flex gap-6 text-sm overflow-x-auto">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`py-3 border-b-2 whitespace-nowrap ${
              pathname === l.href ? "border-terracotta text-terracotta" : "border-transparent text-ink/60 hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
