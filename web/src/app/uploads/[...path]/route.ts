import { apiBase } from "@/lib/site";

export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (path.some((part) => part === ".." || part.includes("/"))) {
    return new Response("Not found", { status: 404 });
  }
  const response = await fetch(`${apiBase()}/uploads/${path.map(encodeURIComponent).join("/")}`, {
    cache: "no-store",
  }).catch(() => null);
  if (!response?.ok || !response.body) return new Response("Not found", { status: 404 });
  return new Response(response.body, {
    headers: {
      "Content-Type": response.headers.get("content-type") || "application/octet-stream",
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
