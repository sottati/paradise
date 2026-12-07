import type { APIRoute } from "astro"
import { cabins } from "@/data/catalog"
import { abs } from "@/lib/content"
import { jsonResponse } from "@/lib/responses"

// Vercel devuelve este cuerpo con status 404 para rutas inexistentes bajo /api.
export const GET: APIRoute = () =>
  jsonResponse({
    error: {
      status: 404,
      code: "not_found",
      message: `No resource at this path. Valid cabin slugs: ${cabins.map((c) => c.slug).join(", ")}.`,
      documentation: abs("/openapi.json"),
    },
  })
