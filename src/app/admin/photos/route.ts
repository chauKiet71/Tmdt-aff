import { acceptPhoto } from "@/lib/destry/photo-upload";
import { savePhoto } from "@/lib/destry/photos";

/** A product photo. Answers with its name. */
export const POST = (request: Request) =>
  acceptPhoto(request, async (file) => {
    const name = await savePhoto(file);
    return name ? { name } : null;
  });
