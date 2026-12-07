import type { APIRoute } from "astro"
import { site, SITE_URL } from "@/data/site"
import { jsonResponse } from "@/lib/responses"

export const GET: APIRoute = () =>
  jsonResponse({
    protocol_version: "0.1",
    organization: {
      name: site.name,
      domain: new URL(SITE_URL).hostname,
    },
    web: {},
  })
