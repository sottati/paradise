import type { APIRoute } from "astro"
import { llmsFullTxt } from "@/lib/content"
import { textResponse } from "@/lib/responses"

export const GET: APIRoute = async () => textResponse(await llmsFullTxt())
