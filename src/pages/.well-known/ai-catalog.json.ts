import type { APIRoute } from "astro"
import { site, SITE_URL } from "@/data/site"
import { abs, SKILL_NAME } from "@/lib/content"
import { jsonResponse } from "@/lib/responses"

const host = new URL(SITE_URL).hostname
const urn = (namespace: string, name: string) =>
  `urn:air:${host}:${namespace}:${name}`

export const GET: APIRoute = () =>
  jsonResponse({
    specVersion: "1.0",
    host: {
      displayName: site.name,
      identifier: `did:web:${host}`,
    },
    entries: [
      {
        identifier: urn("skill", SKILL_NAME),
        displayName: `${site.name}: elegir cabaña y consultar disponibilidad`,
        type: "text/markdown",
        url: abs(`/.well-known/agent-skills/${SKILL_NAME}/SKILL.md`),
        representativeQueries: [
          "cabañas en Chapadmalal para 4 personas",
          "consultar disponibilidad en Paradise Chapadmalal",
          "cabin rental near the beach in Chapadmalal Argentina",
        ],
      },
      {
        identifier: urn("api", "cabanas"),
        displayName: `API de cabañas de ${site.name}`,
        type: "application/vnd.oai.openapi+json",
        url: abs("/openapi.json"),
        representativeQueries: [
          "capacidad de las cabañas de Paradise Chapadmalal",
          "fotos de la cabaña Del Mar",
          "list cabins at Paradise Chapadmalal",
        ],
      },
      {
        identifier: urn("docs", "llms"),
        displayName: `${site.name} para modelos de lenguaje`,
        type: "text/plain",
        url: abs("/llms.txt"),
        representativeQueries: [
          "qué servicios tiene Paradise Chapadmalal",
          "dónde queda Paradise Chapadmalal",
        ],
      },
    ],
  })
