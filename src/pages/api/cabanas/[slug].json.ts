import type { APIRoute, GetStaticPaths } from "astro"
import { cabins, type Cabin } from "@/data/catalog"
import { amenities } from "@/data/site"
import { cabinRecord, contactRecord } from "@/lib/content"
import { jsonResponse } from "@/lib/responses"

export const getStaticPaths = (() =>
  cabins.map((cabin) => ({
    params: { slug: cabin.slug },
    props: { cabin },
  }))) satisfies GetStaticPaths

export const GET: APIRoute<{ cabin: Cabin }> = async ({ props }) =>
  jsonResponse({
    ...(await cabinRecord(props.cabin)),
    sharedAmenities: amenities,
    contact: contactRecord,
  })
