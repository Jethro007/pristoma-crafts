import { getStore } from "@netlify/blobs";
export default async () => {
  const data = await getStore({ name: "stock", consistency: "strong" }).get("status", { type: "json" });
  return Response.json(data || {}, { headers: { "cache-control": "no-store" } });
};
export const config = { path: "/api/stock", method: "GET" };
