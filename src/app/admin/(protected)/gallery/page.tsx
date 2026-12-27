"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import type { GalleryImage, Listing } from "@/lib/data-types";

export default function AdminGalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [newAlt, setNewAlt] = useState("");
  const [newListingId, setNewListingId] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/gallery")
      .then((r) => r.json())
      .then(setImages);
    fetch("/api/admin/listings")
      .then((r) => r.json())
      .then(setListings);
  }, []);

  async function save(updated: GalleryImage[]) {
    setSaving(true);
    await fetch("/api/admin/gallery", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    setImages(updated);
    setSaving(false);
  }

  function addImage() {
    if (!newUrl) return;
    const updated = [
      ...images,
      {
        id: crypto.randomUUID(),
        url: newUrl,
        alt: newAlt || "La Casita de Nanie",
        order: images.length + 1,
        listingId: newListingId || undefined,
      },
    ];
    setNewUrl("");
    setNewAlt("");
    setNewListingId("");
    save(updated);
  }

  function removeImage(id: string) {
    save(images.filter((img) => img.id !== id));
  }

  function updateListingTag(id: string, listingId: string) {
    save(images.map((img) => (img.id === id ? { ...img, listingId: listingId || undefined } : img)));
  }

  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= images.length) return;
    const updated = [...images];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    save(updated.map((img, i) => ({ ...img, order: i + 1 })));
  }

  return (
    <div>
      <h1 className="text-2xl font-serif mb-8">Galerie photos</h1>

      <div className="border border-black/10 bg-white p-6 mb-8">
        <p className="text-xs uppercase tracking-wide text-ink/50 mb-4">Ajouter une photo (URL déjà hébergée)</p>
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_auto] gap-3">
          <input
            placeholder="https://…"
            className="border border-black/10 px-3 py-2"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
          />
          <input
            placeholder="Description"
            className="border border-black/10 px-3 py-2"
            value={newAlt}
            onChange={(e) => setNewAlt(e.target.value)}
          />
          <select
            className="border border-black/10 px-3 py-2"
            value={newListingId}
            onChange={(e) => setNewListingId(e.target.value)}
          >
            <option value="">Général (maison)</option>
            {listings.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name.fr}
              </option>
            ))}
          </select>
          <button onClick={addImage} className="rounded-full bg-terracotta text-white px-6 py-2 text-sm">
            Ajouter
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {images.map((img, i) => (
          <div key={img.id} className="border border-black/10 bg-white">
            <div className="relative aspect-[4/3]">
              <Image src={img.url} alt={img.alt} fill unoptimized className="object-cover" />
            </div>
            <div className="p-2 space-y-2">
              <select
                className="w-full border border-black/10 px-2 py-1 text-xs"
                value={img.listingId || ""}
                onChange={(e) => updateListingTag(img.id, e.target.value)}
              >
                <option value="">Général (maison)</option>
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name.fr}
                  </option>
                ))}
              </select>
              <div className="flex items-center justify-between text-xs">
                <div className="flex gap-1">
                  <button onClick={() => move(i, -1)} className="px-2 py-1 hover:bg-sand-dark">↑</button>
                  <button onClick={() => move(i, 1)} className="px-2 py-1 hover:bg-sand-dark">↓</button>
                </div>
                <button onClick={() => removeImage(img.id)} className="text-terracotta">Supprimer</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {saving && <p className="text-xs text-ink/40 mt-4">Enregistrement…</p>}
    </div>
  );
}
