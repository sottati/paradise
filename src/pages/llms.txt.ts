import type { APIRoute } from "astro"
import { llmsTxt } from "@/lib/content"
import { textResponse } from "@/lib/responses"

export const GET: APIRoute = () => textResponse(llmsTxt())
