import { matches } from "@/lib/links";
import { getProducts } from "@/lib/server/queries";

export async function GET(request: Request) {
  const query = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  const found = query ? (await getProducts()).filter((p) => matches(p, query)) : [];
  return Response.json({ total: found.length, items: found.slice(0, 5) });
}
