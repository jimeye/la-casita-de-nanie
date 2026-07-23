import "server-only";
import fs from "fs/promises";
import path from "path";
import type {
  VillaData,
  Listing,
  GalleryImage,
  BlockedRange,
  Booking,
  SiteSettings,
} from "./data-types";

const dataPath = (file: string) => path.join(process.cwd(), "data", file);
const tmpDataPath = (file: string) => path.join("/tmp", "la-casita-data", file);

const githubToken = process.env.GITHUB_TOKEN;
const githubOwner = process.env.GITHUB_REPO_OWNER;
const githubRepo = process.env.GITHUB_REPO_NAME;
const githubBranch = process.env.GITHUB_BRANCH || "main";

function shouldPersistToGithub() {
  return Boolean(githubToken && githubOwner && githubRepo);
}

async function getGitHubFileSha(file: string) {
  if (!shouldPersistToGithub()) return null;
  const url = `https://api.github.com/repos/${githubOwner}/${githubRepo}/contents/${file}?ref=${githubBranch}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${githubToken}`,
      "Content-Type": "application/json",
      Accept: "application/vnd.github+json",
    },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) return null;
  const data = (await res.json()) as { sha?: string };
  return data.sha ?? null;
}

async function persistToGithub(file: string, json: string) {
  if (!shouldPersistToGithub()) return;
  try {
    const content = Buffer.from(json, "utf8").toString("base64");
    const sha = await getGitHubFileSha(`data/${file}`);
    const url = `https://api.github.com/repos/${githubOwner}/${githubRepo}/contents/data/${file}`;
    const body = {
      message: `chore(admin): update ${file}`,
      content,
      branch: githubBranch,
      sha: sha ?? undefined,
    };
    const res = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${githubToken}`,
        "Content-Type": "application/json",
        Accept: "application/vnd.github+json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.error("GitHub persist failed", res.status, await res.text());
    }
  } catch (e) {
    console.error("GitHub persist error", e);
  }
}

async function readJson<T>(file: string): Promise<T> {
  const paths = [tmpDataPath(file), dataPath(file)];
  let lastErr: unknown;
  for (const p of paths) {
    try {
      const raw = await fs.readFile(p, "utf8");
      return JSON.parse(raw) as T;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Unable to read data file");
}

async function writeJson<T>(file: string, data: T) {
  const fullPath = dataPath(file);
  const json = JSON.stringify(data, null, 2);
  try {
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, json, "utf8");
    await persistToGithub(file, json);
    return;
  } catch {
    // Vercel FS est en lecture seule : fallback /tmp pour permettre l'admin en runtime (non persistant sans GitHub)
    const fallback = tmpDataPath(file);
    await fs.mkdir(path.dirname(fallback), { recursive: true });
    await fs.writeFile(fallback, json, "utf8");
    await persistToGithub(file, json);
  }
}

export async function getVilla() {
  return readJson<VillaData>("villa.json");
}

export async function setVilla(payload: VillaData) {
  await writeJson("villa.json", payload);
  return payload;
}

export async function getListings() {
  return readJson<Listing[]>("listings.json");
}

export async function setListings(payload: Listing[]) {
  await writeJson("listings.json", payload);
  return payload;
}

export async function getListing(id: string) {
  const listings = await getListings();
  return listings.find((l) => l.id === id) ?? null;
}

export async function getGallery() {
  return readJson<GalleryImage[]>("gallery.json");
}

export async function setGallery(payload: GalleryImage[]) {
  await writeJson("gallery.json", payload);
  return payload;
}

export async function getBlockedRanges() {
  return readJson<BlockedRange[]>("blocked-dates.json");
}

export async function setBlockedRanges(payload: BlockedRange[]) {
  await writeJson("blocked-dates.json", payload);
  return payload;
}

export async function getBookings() {
  return readJson<Booking[]>("bookings.json");
}

export async function setBookings(payload: Booking[]) {
  await writeJson("bookings.json", payload);
  return payload;
}

export async function addBooking(booking: Booking) {
  const bookings = await getBookings();
  bookings.push(booking);
  await setBookings(bookings);
  return booking;
}

export async function updateBooking(id: string, patch: Partial<Booking>) {
  const bookings = await getBookings();
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  bookings[idx] = { ...bookings[idx], ...patch };
  await setBookings(bookings);
  return bookings[idx];
}

export async function getSettings() {
  return readJson<SiteSettings>("settings.json");
}

export async function setSettings(payload: SiteSettings) {
  await writeJson("settings.json", payload);
  return payload;
}

export type {
  VillaData,
  Listing,
  GalleryImage,
  BlockedRange,
  Booking,
  SiteSettings,
} from "./data-types";
