import { adminRoute, refreshSite } from "@/lib/admin-route";
import { getListings, setListings } from "@/lib/data";
import { listingsSchema } from "@/lib/validation";

export const GET = adminRoute(async () => (await getListings()).sort((a, b) => a.order - b.order));

export const PUT = adminRoute(async (req) => {
  const saved = await setListings(listingsSchema.parse(await req.json()));
  refreshSite();
  return saved;
});
