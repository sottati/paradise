import type { APIRoute } from "astro"
import { homeMarkdown } from "@/lib/content"
import { markdownResponse } from "@/lib/responses"

export const GET: APIRoute = () => markdownResponse(homeMarkdown())
