"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import AdminFooter from "@/components/admin/AdminFooter";

export default function AdminLoginPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (data.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(data.error || "Mot de passe invalide");
      }
    } catch {
      setError("Erreur serveur");
    }
    setLoading(false);
  }

  return (
    <div className="flex min-h-svh flex-col bg-sand px-5">
      <main className="m-auto w-full max-w-sm py-10">
        <h1 className="mb-2 text-center text-7xl [-webkit-text-stroke:0.024em_currentColor]">casita.</h1>
        <p className="mb-10 text-center">Administration</p>
        <form onSubmit={handleSubmit}>
          <label className="mb-5 block">
            <span className="mb-1.5 block">Mot de passe</span>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              autoComplete="current-password"
              autoFocus
              required
              className="field"
            />
          </label>
          {error && <p role="alert" className="mb-5 text-error">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-black py-4 text-white transition-colors hover:bg-graphite disabled:opacity-60"
          >
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </main>
      <AdminFooter />
    </div>
  );
}
