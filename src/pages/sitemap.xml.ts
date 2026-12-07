import type { APIRoute } from "astro"
import { cabinPath, cabins } from "@/data/catalog"
import { SITE_URL } from "@/data/site"

const lastmod = new Date().toISOString().slice(0, 10)

const pages = [
  { path: "/", priority: "1.0" },
  { path: "/cabanas", priority: "0.9" },
  ...cabins.map((c) => ({ path: cabinPath(c.slug), priority: "0.8" })),
]

export const GET: APIRoute = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) => `  <url>
    <loc>${new URL(p.path, SITE_URL).href}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } }
  )
