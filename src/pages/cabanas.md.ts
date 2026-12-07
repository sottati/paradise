import type { APIRoute } from "astro"
import { cabinsMarkdown } from "@/lib/content"
import { markdownResponse } from "@/lib/responses"

export const GET: APIRoute = () => markdownResponse(cabinsMarkdown())
