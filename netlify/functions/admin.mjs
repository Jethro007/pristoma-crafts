import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual } from "node:crypto";
const hash = s => createHash("sha256").update(String(s)).digest();
export default async req => {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return new Response("Set ADMIN_PASSWORD in Netlify", { status: 500 });
  const body = await req.json().catch(() => null);
  if (!body || !timingSafeEqual(hash(body.password), hash(secret))) return new Response("Wrong password", { status: 401 });
  const store = getStore({ name: "stock", consistency: "strong" });
  if (body.statuses) {
    const clean = Object.fromEntries(Object.entries(body.statuses)
      .filter(([k, v]) => /^[a-z-]{1,40}$/.test(k) && ["in", "out", "made"].includes(v)));
    await store.setJSON("status", clean);
  }
  return Response.json((await store.get("status", { type: "json" })) || {});
};
export const config = { path: "/api/admin", method: "POST", rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] } };
