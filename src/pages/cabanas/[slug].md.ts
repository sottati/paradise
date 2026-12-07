import type { APIRoute, GetStaticPaths } from "astro"
import { cabins, type Cabin } from "@/data/catalog"
import { cabinMarkdown } from "@/lib/content"
import { markdownResponse } from "@/lib/responses"

export const getStaticPaths = (() =>
  cabins.map((cabin) => ({
    params: { slug: cabin.slug },
    props: { cabin },
  }))) satisfies GetStaticPaths

export const GET: APIRoute<{ cabin: Cabin }> = async ({ props }) =>
  markdownResponse(await cabinMarkdown(props.cabin))
