import { adminRoute, refreshSite } from "@/lib/admin-route";
import { getVilla, setVilla } from "@/lib/data";
import { villaSchema } from "@/lib/validation";

export const GET = adminRoute(() => getVilla());

export const PUT = adminRoute(async (req) => {
  const saved = await setVilla(villaSchema.parse(await req.json()));
  refreshSite();
  return saved;
});
