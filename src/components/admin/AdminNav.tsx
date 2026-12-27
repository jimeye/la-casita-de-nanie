"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/admin", label: "Accueil" },
  { href: "/admin/bookings", label: "Réservations" },
  { href: "/admin/blocked-dates", label: "Dates bloquées" },
  { href: "/admin/rooms", label: "Chambres et prix" },
  { href: "/admin/gallery", label: "Photos" },
  { href: "/admin/villa", label: "La maison" },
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
    <header className="bg-black text-white lg:sticky lg:top-0 lg:flex lg:h-svh lg:w-60 lg:shrink-0 lg:flex-col">
      <div className="flex items-center justify-between px-5 pt-5 lg:block lg:px-7 lg:pt-8">
        <Link href="/admin" className="font-serif text-4xl [-webkit-text-stroke:0.024em_currentColor]">casita.</Link>
        <div className="flex gap-4 text-sm lg:hidden">
          <a href="/fr" target="_blank" className="underline">Voir le site</a>
          <button onClick={logout} className="underline">Quitter</button>
        </div>
      </div>
      <nav aria-label="Administration" className="flex gap-1 overflow-x-auto px-3 py-4 lg:mt-8 lg:flex-col lg:px-4">
        {links.map((l) => {
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-4 py-2.5 transition-colors ${active ? "bg-sand text-ink" : "hover:bg-graphite"}`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto hidden flex-col items-start gap-3 px-8 pb-8 text-sm lg:flex">
        <a href="/fr" target="_blank" className="underline">Voir le site</a>
        <button onClick={logout} className="underline">Se déconnecter</button>
      </div>
    </header>
  );
}
