import { randomUUID } from "crypto";
import { adminRoute } from "@/lib/admin-route";
import { getBlockedRanges, setBlockedRanges } from "@/lib/data";
import { locked } from "@/lib/db";
import { blockedRangeSchema } from "@/lib/validation";

export const GET = adminRoute(() => getBlockedRanges());

export const POST = adminRoute(async (req) => {
  const range = blockedRangeSchema.parse(await req.json());
  return locked(async (client) =>
    setBlockedRanges([...(await getBlockedRanges(client)), { id: randomUUID(), ...range, listingId: range.listingId || undefined }], client)
  );
});

export const DELETE = adminRoute(async (req) => {
  const id = new URL(req.url).searchParams.get("id");
  return locked(async (client) => setBlockedRanges((await getBlockedRanges(client)).filter((r) => r.id !== id), client));
});
