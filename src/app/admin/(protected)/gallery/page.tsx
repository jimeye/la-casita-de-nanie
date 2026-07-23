"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import type { GalleryImage } from "@/lib/data-types";

export default function AdminGalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [newAlt, setNewAlt] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/gallery")
      .then((r) => r.json())
      .then(setImages);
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
    const updated = [...images, { id: crypto.randomUUID(), url: newUrl, alt: newAlt || "La Casita de Nanie", order: images.length + 1 }];
    setNewUrl("");
    setNewAlt("");
    save(updated);
  }

  function removeImage(id: string) {
    save(images.filter((img) => img.id !== id));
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
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_auto] gap-3">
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
          <button onClick={addImage} className="rounded-full bg-terracotta text-white px-6 py-2 text-sm">
            Ajouter
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {images.map((img, i) => (
          <div key={img.id} className="border border-black/10 bg-white">
            <div className="relative aspect-[4/3]">
              <Image src={img.url} alt={img.alt} fill className="object-cover" />
            </div>
            <div className="p-2 flex items-center justify-between text-xs">
              <div className="flex gap-1">
                <button onClick={() => move(i, -1)} className="px-2 py-1 hover:bg-sand-dark">↑</button>
                <button onClick={() => move(i, 1)} className="px-2 py-1 hover:bg-sand-dark">↓</button>
              </div>
              <button onClick={() => removeImage(img.id)} className="text-terracotta">Supprimer</button>
            </div>
          </div>
        ))}
      </div>
      {saving && <p className="text-xs text-ink/40 mt-4">Enregistrement…</p>}
    </div>
  );
}
