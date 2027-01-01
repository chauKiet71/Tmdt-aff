import { readShop } from "@/lib/destry/catalog-store";
import { isNewClick, recordClick } from "@/lib/destry/click-log";
import { PLACES } from "@/lib/destry/click-report";
import { isAdmin } from "@/lib/destry/session";
import type { BuyPlace } from "@/types/destry";

const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|facebookexternalhit/i;
const isPlace = (place: string | null): place is BuyPlace => place !== null && Object.hasOwn(PLACES, place);

/**
 * Visitors' browsers report a click on "Mua ngay" here; see BuyNow. Open to everybody, but under /admin because the
 * session cookie is only sent there, and the admin's own clicks must not count.
 */
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("sp"));
  const place = searchParams.get("o");
  // Not sent by older browsers, nor without https.
  const from = request.headers.get("sec-fetch-site");
  if (!isPlace(place) || (from && from !== "same-origin")) return new Response(null, { status: 400 });
  if (!(await readShop()).products.some((product) => product.id === id)) return new Response(null, { status: 404 });

  const agent = request.headers.get("user-agent") ?? "";
  // The last address is the one our own proxy saw; those before it can be made up.
  const address = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
  if (agent && !BOTS.test(agent) && !(await isAdmin()) && isNewClick(address, agent, id)) await recordClick({ time: Date.now(), product: id, place });
  return new Response(null, { status: 204 });
}
