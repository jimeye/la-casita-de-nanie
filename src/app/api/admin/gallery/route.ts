import { adminRoute, refreshSite } from "@/lib/admin-route";
import { getGallery, prunePhotos, setGallery } from "@/lib/data";
import { gallerySchema } from "@/lib/validation";

export const GET = adminRoute(async () => (await getGallery()).sort((a, b) => a.order - b.order));

export const PUT = adminRoute(async (req) => {
  const gallery = await setGallery(gallerySchema.parse(await req.json()));
  await prunePhotos(gallery);
  refreshSite();
  return gallery;
});
