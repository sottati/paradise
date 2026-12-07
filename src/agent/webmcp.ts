// Herramientas WebMCP del sitio (https://webmachinelearning.github.io/webmcp/).
//
// Dos capas:
// 1. Herramientas propias del dominio (cabañas, contacto, consulta, navegación).
// 2. El puente de ui-sdk (`snapshot`, `query`, `act`), que deja a un agente leer
//    y operar los componentes de la página (galería, menú, formulario).
//
// En navegadores sin WebMCP no se registra nada y el sitio funciona igual.

import { createAgent, registerTools } from "@ui-sdk/react/agent"
import { cabinPath, cabins, getCabin } from "@/data/catalog"
import { amenities, site, whatsappUrl } from "@/data/site"
import { buildInquiry, type InquiryInput } from "@/lib/inquiry"

interface ToolAnnotations {
  readOnlyHint?: boolean
  untrustedContentHint?: boolean
  consequentialHint?: boolean
}

interface WebMcpTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  annotations?: ToolAnnotations
  execute: (input: never, context?: { signal?: AbortSignal }) => unknown
}

interface ModelContext {
  registerTool: (
    tool: WebMcpTool,
    options?: { signal?: AbortSignal }
  ) => Promise<void> | void
  waitForToolsUntil?: (promise: Promise<unknown>) => void
}

const slugs = cabins.map((c) => c.slug)
const sections = {
  amenities: "#servicios",
  reviews: "#opiniones",
  location: "#ubicacion",
  inquiry: "#consulta",
} as const

const absolute = (path: string) => new URL(path, location.origin).href

function cabinSummary(cabin: (typeof cabins)[number]) {
  return {
    slug: cabin.slug,
    name: cabin.name,
    maxGuests: cabin.maxGuests,
    summary: cabin.summary,
    url: absolute(cabinPath(cabin.slug)),
    markdownUrl: absolute(`${cabinPath(cabin.slug)}.md`),
  }
}

const tools: WebMcpTool[] = [
  {
    name: "list_cabins",
    description:
      "List the three cabins at Paradise Chapadmalal (Chapadmalal, Argentina) with their maximum number of guests, a short summary in Spanish and links. Use it to pick a cabin that fits a group.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    execute: () => ({
      cabins: cabins.map(cabinSummary),
      sharedAmenities: amenities.map((a) => a.title),
      booking:
        "No online booking. Use prepare_availability_inquiry to build a WhatsApp message for the hosts.",
    }),
  },
  {
    name: "get_cabin",
    description:
      "Get the details of one cabin: capacity, highlights, shared amenities and photos with their descriptions (in Spanish).",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          enum: slugs,
          description: "Cabin identifier, from list_cabins.",
        },
      },
      required: ["slug"],
    },
    annotations: { readOnlyHint: true },
    execute: async ({ slug }: { slug: string }, context) => {
      const cabin = getCabin(slug)
      if (!cabin) {
        return {
          error: `Unknown cabin "${slug}". Valid slugs: ${slugs.join(", ")}.`,
        }
      }
      try {
        const response = await fetch(`/api/cabanas/${cabin.slug}.json`, {
          signal: context?.signal,
        })
        if (response.ok) return await response.json()
      } catch {
        // Sin red: devolvemos lo que hay en memoria.
      }
      return {
        ...cabinSummary(cabin),
        highlights: cabin.highlights,
        sharedAmenities: amenities,
      }
    },
  },
  {
    name: "get_contact_info",
    description:
      "Get how to contact the hosts and book: WhatsApp number and link, Instagram, Google Maps location and directions.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
    execute: () => ({
      hosts: site.hosts,
      whatsapp: whatsappUrl,
      whatsappNumber: site.contact.whatsappDisplay,
      instagram: site.contact.instagram,
      googleMaps: site.contact.googleMaps,
      directions: site.contact.googleMapsDirections,
      location: `${site.location.locality}, ${site.location.region}, ${site.location.countryName}`,
      coordinates: {
        latitude: site.location.latitude,
        longitude: site.location.longitude,
      },
      howToBook:
        "There is no online booking or payment. Send an availability inquiry by WhatsApp; the hosts confirm availability and prices.",
    }),
  },
  {
    name: "prepare_availability_inquiry",
    description:
      "Build the WhatsApp message and link to ask the hosts about availability. It sends nothing: show the link to the person so they can send it. Never quote prices or availability yourself.",
    inputSchema: {
      type: "object",
      properties: {
        cabin: {
          type: "string",
          enum: slugs,
          description:
            "Cabin identifier. Omit if the person has no preference.",
        },
        checkIn: {
          type: "string",
          format: "date",
          description: "Arrival date, YYYY-MM-DD.",
        },
        checkOut: {
          type: "string",
          format: "date",
          description: "Departure date, YYYY-MM-DD. Must be after checkIn.",
        },
        guests: {
          type: "integer",
          minimum: 1,
          description: "Number of guests.",
        },
        name: { type: "string", description: "Name of the person asking." },
        message: {
          type: "string",
          description: "Extra question or comment, in Spanish if possible.",
        },
      },
    },
    annotations: { readOnlyHint: true },
    execute: (input: InquiryInput) => buildInquiry(input),
  },
  {
    name: "navigate_to",
    description:
      "Open a page or section of the site: home, the cabin list, one cabin page, or a home section (amenities, reviews, location, inquiry form).",
    inputSchema: {
      type: "object",
      properties: {
        destination: {
          type: "string",
          enum: ["home", "cabins", ...slugs, ...Object.keys(sections)],
        },
      },
      required: ["destination"],
    },
    execute: ({ destination }: { destination: string }) => {
      let path: string | undefined
      if (destination === "home") path = "/"
      else if (destination === "cabins") path = "/cabanas"
      else if (getCabin(destination))
        path = cabinPath(getCabin(destination)!.slug)
      else if (destination in sections)
        path = `/${sections[destination as keyof typeof sections]}`
      if (!path) return { error: `Unknown destination "${destination}".` }
      const url = absolute(path)
      // Dejamos que la respuesta llegue al agente antes de navegar.
      setTimeout(() => location.assign(url), 50)
      return { navigatingTo: url }
    },
  },
]

function getModelContext(): ModelContext | undefined {
  const doc = document as Document & { modelContext?: ModelContext }
  const nav = navigator as Navigator & { modelContext?: ModelContext }
  return doc.modelContext ?? nav.modelContext
}

// Puente de ui-sdk. Los controles marcados con data-agent-confirm siempre
// esperan a la persona.
const agent = createAgent({ allow: (step) => !step.confirm })
Object.assign(window, { agent })

const modelContext = getModelContext()
if (modelContext?.registerTool) {
  const controller = new AbortController()
  const registrations = tools.map(async (tool) => {
    try {
      await modelContext.registerTool(tool, { signal: controller.signal })
    } catch (error) {
      console.warn(`WebMCP: no se pudo registrar ${tool.name}`, error)
    }
  })
  registerTools(agent, { allow: (step) => !step.confirm })
  modelContext.waitForToolsUntil?.(Promise.allSettled(registrations))
  // Para quitar las herramientas propias: controller.abort().
  Object.assign(window, { webMcpTools: controller })
}
