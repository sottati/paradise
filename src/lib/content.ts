// Contenido para agentes generado en el build: markdown de cada página,
// llms.txt, la API JSON estática y la skill. Sólo para el servidor.

import { getImage } from "astro:assets"
import {
  cabinPath,
  cabins,
  guestsLabel,
  type Cabin,
  type CabinSlug,
} from "@/data/catalog"
import { photos } from "@/data/photos"
import {
  amenities,
  formatDate,
  gardenText,
  reviews,
  reviewsSummary,
  site,
  SITE_URL,
  whatsappUrl,
} from "@/data/site"

export const abs = (path: string) => new URL(path, SITE_URL).href

export interface PhotoRecord {
  url: string
  alt: string
  width: number
  height: number
}

export interface CabinRecord {
  slug: CabinSlug
  name: string
  maxGuests: number
  summary: string
  highlights: string[]
  url: string
  markdownUrl: string
  apiUrl: string
  photos: PhotoRecord[]
}

const photoCache = new Map<CabinSlug, Promise<PhotoRecord[]>>()

export function cabinPhotos(slug: CabinSlug): Promise<PhotoRecord[]> {
  let cached = photoCache.get(slug)
  if (!cached) {
    cached = Promise.all(
      photos[slug].map(async (photo) => {
        const image = await getImage({
          src: photo.src,
          width: 1600,
          format: "webp",
        })
        return {
          url: abs(image.src),
          alt: photo.alt,
          width: Number(image.attributes.width),
          height: Number(image.attributes.height),
        }
      })
    )
    photoCache.set(slug, cached)
  }
  return cached
}

export async function cabinRecord(cabin: Cabin): Promise<CabinRecord> {
  return {
    slug: cabin.slug,
    name: cabin.name,
    maxGuests: cabin.maxGuests,
    summary: cabin.summary,
    highlights: cabin.highlights,
    url: abs(cabinPath(cabin.slug)),
    markdownUrl: abs(`${cabinPath(cabin.slug)}.md`),
    apiUrl: abs(`/api/cabanas/${cabin.slug}.json`),
    photos: await cabinPhotos(cabin.slug),
  }
}

export const contactRecord = {
  whatsapp: whatsappUrl,
  whatsappNumber: `+${site.contact.whatsappNumber}`,
  instagram: site.contact.instagram,
  googleMaps: site.contact.googleMaps,
  directions: site.contact.googleMapsDirections,
  howToBook:
    "No online booking or payment. Send an availability inquiry by WhatsApp; the hosts confirm availability and prices.",
}

export const locationRecord = {
  locality: site.location.locality,
  region: site.location.region,
  country: site.location.countryName,
  latitude: site.location.latitude,
  longitude: site.location.longitude,
}

// ---------- Markdown ----------

const contactMarkdown = `## Consultas y reservas

No hay reservas ni pagos online. Para consultar disponibilidad y precios, escribí por WhatsApp a ${site.hosts}: [${site.contact.whatsappDisplay}](${whatsappUrl}).

Podés incluir en el mensaje la cabaña, las fechas de llegada y salida y la cantidad de personas. Un enlace con el mensaje armado tiene esta forma: \`${whatsappUrl}?text=<mensaje codificado>\`.

- Instagram: [${site.contact.instagramHandle}](${site.contact.instagram})
- Ubicación en Google Maps: [Cabañas Paradise Chapadmalal](${site.contact.googleMaps})`

const amenitiesMarkdown = `## Servicios

${amenities.map((a) => `- **${a.title}.** ${a.description}`).join("\n")}`

const cabinListMarkdown = cabins
  .map(
    (c) =>
      `- [${c.name}](${abs(cabinPath(c.slug))}) (${guestsLabel(c.maxGuests).toLowerCase()}): ${c.summary}`
  )
  .join("\n")

export function homeMarkdown() {
  return `# ${site.name}: cabañas de mar en Chapadmalal

> ${site.description}

URL: ${SITE_URL}/

El lugar perfecto para pasar vacaciones o simplemente disfrutar de unos días de descanso con familia y amigos, entre el campo y el mar. Atendido por sus dueños desde ${site.foundingYear}.

## Cabañas

${cabinListMarkdown}

${amenitiesMarkdown}

## Jardín

${gardenText}

## Opiniones

Calificación de ${reviewsSummary.rating.toLocaleString("es-AR")} sobre 5 en ${reviewsSummary.source}, con ${reviewsSummary.count} opiniones (dato consultado el ${formatDate(reviewsSummary.checkedOn)}).

${reviewsSummary.summary} (${reviewsSummary.summaryAttribution}.)

${reviews.map((r) => `> ${r.text}\n>\n> — ${r.author}, ${r.rating}/5`).join("\n\n")}

## Ubicación

${site.location.locality}, ${site.location.region}, ${site.location.countryName}. Coordenadas: ${site.location.latitude}, ${site.location.longitude}.

${contactMarkdown}
`
}

export function cabinsMarkdown() {
  return `# Cabañas en ${site.location.locality}

> Las tres cabañas de ${site.name}. Todas comparten el jardín con parrilla y fogonero.

URL: ${SITE_URL}/cabanas

${cabinListMarkdown}

${amenitiesMarkdown}

${contactMarkdown}
`
}

export async function cabinMarkdown(cabin: Cabin) {
  const record = await cabinRecord(cabin)
  const others = cabins.filter((c) => c.slug !== cabin.slug)
  return `# ${cabin.name}

> ${cabin.summary}

URL: ${record.url}

## Características

${cabin.highlights.map((h) => `- ${h}`).join("\n")}

Las cabañas comparten el jardín, la parrilla y el fogonero.

## Fotos

${record.photos.map((p) => `- [${p.alt}](${p.url})`).join("\n")}

${amenitiesMarkdown}

## Otras cabañas

${others.map((c) => `- [${c.name}](${abs(cabinPath(c.slug))}): ${guestsLabel(c.maxGuests).toLowerCase()}`).join("\n")}

${contactMarkdown}
`
}

// ---------- llms.txt ----------

export function llmsTxt() {
  return `# ${site.name}

> ${site.description} No hay reservas online: la disponibilidad y los precios se consultan por WhatsApp.

El sitio está en español. Cada página tiene una versión en markdown: agregá \`.md\` a la ruta o pedila con \`Accept: text/markdown\`.

## Páginas

- [Inicio](${SITE_URL}/index.md): presentación, servicios, opiniones y ubicación
- [Cabañas](${SITE_URL}/cabanas.md): las tres cabañas y su capacidad
${cabins.map((c) => `- [${c.name}](${abs(`${cabinPath(c.slug)}.md`)}): ${guestsLabel(c.maxGuests).toLowerCase()}`).join("\n")}

## Datos

- [API JSON de cabañas](${SITE_URL}/api/cabanas.json): capacidad, características y fotos con texto alternativo
- [OpenAPI](${SITE_URL}/openapi.json): descripción de la API
- [Skill para agentes](${SITE_URL}/.well-known/agent-skills/paradise-chapadmalal/SKILL.md): cómo ayudar a una persona a elegir cabaña y consultar disponibilidad

## Contacto

- [WhatsApp](${whatsappUrl}): consultas de disponibilidad y precios
- [Instagram](${site.contact.instagram})
- [Google Maps](${site.contact.googleMaps})

## Optional

- [Contenido completo](${SITE_URL}/llms-full.txt): todas las páginas en un solo archivo
`
}

export async function llmsFullTxt() {
  const cabinPages = await Promise.all(cabins.map(cabinMarkdown))
  return [homeMarkdown(), cabinsMarkdown(), ...cabinPages].join("\n---\n\n")
}

// ---------- Skill ----------

export const SKILL_NAME = "paradise-chapadmalal"
export const SKILL_DESCRIPTION =
  "Help a person choose one of the three cabins at Paradise Chapadmalal (Chapadmalal, Buenos Aires, Argentina) and prepare an availability inquiry to the hosts over WhatsApp."

export function skillMarkdown() {
  return `---
name: ${SKILL_NAME}
description: ${SKILL_DESCRIPTION}
---

# Paradise Chapadmalal

${site.name} rents three wooden cabins in ${site.location.locality}, ${site.location.region}, ${site.location.countryName}. The site content is in Spanish (es-AR).

| Cabin | Slug | Max guests |
| --- | --- | --- |
${cabins.map((c) => `| ${c.name} | \`${c.slug}\` | ${c.maxGuests} |`).join("\n")}

All cabins share a garden with a grill (parrilla) and fire pit (fogonero). Shared services: ${amenities.map((a) => a.title.toLowerCase()).join(", ")}.

## Read the site

- \`GET ${SITE_URL}/llms.txt\`: index of every page.
- Any page as markdown: request it with \`Accept: text/markdown\`, or add \`.md\` to the path (\`/index.md\`, \`/cabanas.md\`, \`/cabanas/<slug>.md\`).
- \`GET ${SITE_URL}/api/cabanas.json\` and \`/api/cabanas/<slug>.json\`: structured data, described in \`${SITE_URL}/openapi.json\`.

## Use the page (WebMCP)

In a browser that supports WebMCP, every page registers these tools on \`document.modelContext\`:

- \`list_cabins\`: the three cabins with capacity and links.
- \`get_cabin\`: details and photos of one cabin, by slug.
- \`get_contact_info\`: WhatsApp, Instagram, Google Maps and how booking works.
- \`prepare_availability_inquiry\`: builds the WhatsApp message and link from cabin, dates and guests. It sends nothing.
- \`navigate_to\`: opens the home page, the cabin list, a cabin page or a home section.
- \`snapshot\`, \`query\`, \`act\`: read and operate the page's ui-sdk components (gallery, menu, inquiry form fields).

The inquiry form is also a declarative WebMCP tool, \`request_availability\`. The agent fills it; the person reviews it and presses the button.

## Book a stay

1. Ask the person for dates (check-in, check-out) and number of guests.
2. Pick a cabin whose max guests fits the group. For more than 6 people, suggest asking about two cabins.
3. Call \`prepare_availability_inquiry\`, or build \`${whatsappUrl}?text=<url-encoded message>\` yourself.
4. Show the message and the link to the person. They send it from WhatsApp.

## Rules

- There is no online booking, payment, calendar or price list. Never state prices or availability; the hosts confirm both over WhatsApp.
- Do not send messages on the person's behalf without their explicit approval.
- Do not invent details the site does not state, such as number of bedrooms, pet policy or check-in times. Suggest asking the hosts.
`
}
