import type { APIRoute } from "astro"
import { abs } from "@/lib/content"

// RFC 9727. Se sirve con Content-Type application/linkset+json (ver vercel.json).
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      {
        linkset: [
          {
            anchor: abs("/api/"),
            "service-desc": [
              {
                href: abs("/openapi.json"),
                type: "application/vnd.oai.openapi+json;version=3.1",
              },
            ],
            "service-doc": [{ href: abs("/llms.txt"), type: "text/plain" }],
            describedby: [
              {
                href: abs("/.well-known/agent-skills/index.json"),
                type: "application/json",
              },
            ],
          },
        ],
      },
      null,
      2
    ),
    { headers: { "Content-Type": "application/linkset+json" } }
  )
