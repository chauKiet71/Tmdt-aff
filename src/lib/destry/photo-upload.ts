import "server-only";
import { isAdmin } from "./session";

const MAX_BYTES = 15 * 1024 * 1024;
const refuse = (status: number, message: string) => Response.json({ message }, { status });

/** Takes one photo as the request body. The session cookie is not sent from other sites. */
export async function acceptPhoto(request: Request, save: (file: Buffer) => Promise<object | null>) {
  if (!(await isAdmin())) return refuse(401, "phiên đăng nhập đã hết");
  const length = Number(request.headers.get("content-length"));
  if (!length) return refuse(411, "file trống");
  if (length > MAX_BYTES) return refuse(413, "nặng quá 15 MB");
  try {
    const saved = await save(Buffer.from(await request.arrayBuffer()));
    return saved ? Response.json(saved) : refuse(415, "không đọc được, hãy dùng ảnh JPG, PNG hoặc WebP");
  } catch (error) {
    console.error("Could not save the photo", error);
    return refuse(500, "máy chủ không lưu được ảnh");
  }
}
