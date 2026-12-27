import "server-only";
import fs from "fs/promises";
import path from "path";
import type { Pool, PoolClient } from "pg";
import { db, hasDatabase } from "./db";
import type { VillaData, Listing, GalleryImage, BlockedRange, Booking, SiteSettings } from "./data-types";

type Content = {
  villa: VillaData;
  listings: Listing[];
  gallery: GalleryImage[];
  "blocked-dates": BlockedRange[];
  settings: SiteSettings;
};
type Queryable = Pool | PoolClient;

/** Contenu enregistré depuis l'admin ; à défaut, le contenu initial de data/*.json. */
async function read<K extends keyof Content>(key: K, client?: Queryable): Promise<Content[K]> {
  if (hasDatabase()) {
    const { rows } = await (client ?? (await db())).query("select value from content where key = $1", [key]);
    if (rows[0]) return rows[0].value;
  }
  return JSON.parse(await fs.readFile(path.join(process.cwd(), "data", `${key}.json`), "utf8"));
}

async function write<K extends keyof Content>(key: K, value: Content[K], client?: Queryable) {
  await (client ?? (await db())).query(
    `insert into content (key, value) values ($1, $2)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, JSON.stringify(value)]
  );
  return value;
}

export const getVilla = () => read("villa");
export const setVilla = (v: VillaData) => write("villa", v);
export const getListings = (c?: Queryable) => read("listings", c);
export const setListings = (v: Listing[]) => write("listings", v);
export const getGallery = () => read("gallery");
export const setGallery = (v: GalleryImage[]) => write("gallery", v);
export const getBlockedRanges = (c?: Queryable) => read("blocked-dates", c);
export const setBlockedRanges = (v: BlockedRange[], c?: Queryable) => write("blocked-dates", v, c);
export const getSettings = () => read("settings");
export const setSettings = (v: SiteSettings) => write("settings", v);

export async function getListing(id: string) {
  return (await getListings()).find((l) => l.id === id) ?? null;
}

export async function getBookings(client?: Queryable): Promise<Booking[]> {
  if (!hasDatabase()) return [];
  const { rows } = await (client ?? (await db())).query("select data from bookings order by created_at desc");
  return rows.map((r) => r.data);
}

export async function getBooking(id: string, client?: Queryable): Promise<Booking | null> {
  if (!hasDatabase()) return null;
  const { rows } = await (client ?? (await db())).query("select data from bookings where id = $1", [id]);
  return rows[0]?.data ?? null;
}

export async function insertBooking(booking: Booking, client: Queryable) {
  await client.query("insert into bookings (id, data) values ($1, $2)", [booking.id, JSON.stringify(booking)]);
  return booking;
}

export async function updateBooking(id: string, patch: Partial<Booking>, client?: Queryable): Promise<Booking | null> {
  const { rows } = await (client ?? (await db())).query(
    "update bookings set data = data || $2::jsonb where id = $1 returning data",
    [id, JSON.stringify(patch)]
  );
  return rows[0]?.data ?? null;
}

export async function addPhoto(id: string, data: Buffer) {
  await (await db()).query("insert into photos (id, data) values ($1, $2)", [id, data]);
}

export async function getPhoto(id: string): Promise<Buffer | null> {
  if (!hasDatabase()) return null;
  const { rows } = await (await db()).query("select data from photos where id = $1", [id]);
  return rows[0]?.data ?? null;
}

/** Supprime les photos envoyées qui ne figurent plus dans la galerie. */
export async function prunePhotos(gallery: GalleryImage[]) {
  const used = gallery.map((img) => img.url.split("/api/photos/")[1]).filter(Boolean);
  await (await db()).query(
    "delete from photos where not (id = any($1)) and created_at < now() - interval '1 hour'",
    [used]
  );
}
