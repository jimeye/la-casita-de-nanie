import { randomUUID } from "crypto";
import sharp from "sharp";
import { z } from "zod";
import { adminRoute } from "@/lib/admin-route";
import { addPhoto } from "@/lib/data";

/** Réencode l'image : garantit que c'en est une, l'allège et retire les données GPS. */
export const POST = adminRoute(async (req) => {
  const input = Buffer.from(await req.arrayBuffer());
  const webp = await sharp(input)
    .rotate()
    .resize(2400, 2400, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer()
    .catch(() => {
      throw new z.ZodError([{ code: "custom", path: [], message: "Ce fichier n'est pas une photo lisible", input: undefined }]);
    });
  const id = randomUUID();
  await addPhoto(id, webp);
  return { url: `/api/photos/${id}` };
});
