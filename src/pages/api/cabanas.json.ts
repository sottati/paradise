import type { APIRoute } from "astro"
import { cabins } from "@/data/catalog"
import { amenities } from "@/data/site"
import { cabinRecord, contactRecord, locationRecord } from "@/lib/content"
import { jsonResponse } from "@/lib/responses"

export const GET: APIRoute = async () =>
  jsonResponse({
    cabins: await Promise.all(cabins.map(cabinRecord)),
    sharedAmenities: amenities,
    location: locationRecord,
    contact: contactRecord,
  })
