"use client";
import Image from "next/image";
import { Field, Loading, PageTitle, SaveBar, api, primary, useAction, useLoad } from "@/components/admin/ui";
import type { GalleryImage, Listing } from "@/lib/data-types";
import { isPlaceholderImage } from "@/lib/todo";

/** Réduit la photo avant l'envoi : l'hébergement refuse les fichiers de plus de 4,5 Mo. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`« ${file.name} » n’est pas lisible. Utilisez une photo JPG ou PNG.`);
  });
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Photo illisible"))), "image/jpeg", 0.88)
  );
}

export default function AdminGallery() {
  const { data: images, setData, error } = useLoad<GalleryImage[]>("/api/admin/gallery");
  const listings = useLoad<Listing[]>("/api/admin/listings");
  const { status, run, busy, clear } = useAction();
  if (!images || !listings.data) return <Loading error={error ?? listings.error} />;

  const change = (next: GalleryImage[]) => {
    clear();
    setData(next.map((img, i) => ({ ...img, order: i + 1 })));
  };
  const patch = (id: string, p: Partial<GalleryImage>) => change(images.map((img) => (img.id === id ? { ...img, ...p } : img)));
  const move = (i: number, to: number) => {
    const next = [...images];
    next.splice(to, 0, ...next.splice(i, 1));
    change(next);
  };

  async function upload(files: FileList) {
    const added = await run(async () => {
      const list: GalleryImage[] = [];
      for (const file of files) {
        const { url } = await api<{ url: string }>("/api/admin/photos", "POST", await shrink(file));
        list.push({ id: crypto.randomUUID(), url, alt: "", order: 0 });
      }
      return list;
    }, "Photos ajoutées : décrivez-les, puis enregistrez");
    if (added) setData([...added, ...images!].map((img, i) => ({ ...img, order: i + 1 })));
  }

  return (
    <div>
      <PageTitle title="Photos">
        <label className={`${primary} cursor-pointer focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-black`}>
          Ajouter des photos
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={busy}
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.length) void upload(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </PageTitle>
      <p className="mb-6">La première photo de chaque chambre sert d’image principale. L’ordre ici est celui du site.</p>

      <ul className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {images.map((img, i) => (
          <li key={img.id} className="overflow-hidden rounded-photo bg-white">
            <div className="relative aspect-[4/3] bg-sand-dark">
              <Image src={img.url} alt={img.alt} fill unoptimized className="object-cover" />
              {isPlaceholderImage(img.url) && (
                <span className="absolute left-3 top-3 rounded-full bg-black px-3 py-1 text-xs text-white">Illustration à remplacer</span>
              )}
            </div>
            <div className="space-y-3 p-4">
              <Field label="Description de la photo">
                <input className="field" value={img.alt} onChange={(e) => patch(img.id, { alt: e.target.value })} />
              </Field>
              <Field label="Où l’afficher">
                <select className="field" value={img.listingId ?? ""} onChange={(e) => patch(img.id, { listingId: e.target.value || undefined })}>
                  <option value="">La maison</option>
                  {listings.data!.map((l) => <option key={l.id} value={l.id}>{l.name.fr}</option>)}
                </select>
              </Field>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <button className="underline disabled:no-underline disabled:opacity-40" disabled={i === 0} onClick={() => move(i, i - 1)}>Avancer</button>
                <button className="underline disabled:no-underline disabled:opacity-40" disabled={i === images.length - 1} onClick={() => move(i, i + 1)}>Reculer</button>
                <button className="underline disabled:no-underline disabled:opacity-40" disabled={i === 0} onClick={() => move(i, 0)}>En premier</button>
                <button className="ml-auto text-error underline" onClick={() => change(images.filter((x) => x.id !== img.id))}>Retirer</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <SaveBar status={status}>
        <button className={primary} disabled={busy} onClick={() => run(() => api("/api/admin/gallery", "PUT", images), "Enregistré, le site est à jour")}>
          Enregistrer
        </button>
      </SaveBar>
    </div>
  );
}
