import type { APIRoute } from "astro"
import { skillMarkdown } from "@/lib/content"
import { markdownResponse } from "@/lib/responses"

export const GET: APIRoute = () => markdownResponse(skillMarkdown())
