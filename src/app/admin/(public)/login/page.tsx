"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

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
    <div className="min-h-screen flex items-center justify-center bg-sand px-5">
      <form onSubmit={handleSubmit} className="w-full max-w-sm border border-black/10 p-8 bg-white">
        <p className="text-xs uppercase tracking-[0.25em] text-terracotta mb-2 text-center">Administration</p>
        <h1 className="text-2xl font-serif text-center mb-8">La Casita de Nanie</h1>
        <label className="block mb-6">
          <span className="text-xs uppercase tracking-wide text-ink/50">Mot de passe</span>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            autoFocus
            className="mt-1 w-full border border-black/10 px-3 py-2"
          />
        </label>
        {error && <p className="text-sm text-terracotta mb-4">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-terracotta text-white py-3 text-sm tracking-wide hover:bg-terracotta-dark transition-colors disabled:opacity-40"
        >
          {loading ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </div>
  );
}
