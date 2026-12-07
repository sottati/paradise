import type { APIRoute } from "astro"
import { cabins } from "@/data/catalog"
import { site, SITE_URL } from "@/data/site"
import { jsonResponse } from "@/lib/responses"

const photo = {
  type: "object",
  required: ["url", "alt", "width", "height"],
  properties: {
    url: { type: "string", format: "uri" },
    alt: {
      type: "string",
      description: "Description of the photo, in Spanish.",
    },
    width: { type: "integer" },
    height: { type: "integer" },
  },
}

const cabin = {
  type: "object",
  required: [
    "slug",
    "name",
    "maxGuests",
    "summary",
    "highlights",
    "url",
    "photos",
  ],
  properties: {
    slug: { type: "string", enum: cabins.map((c) => c.slug) },
    name: { type: "string" },
    maxGuests: { type: "integer", minimum: 1 },
    summary: { type: "string" },
    highlights: { type: "array", items: { type: "string" } },
    url: { type: "string", format: "uri", description: "HTML page." },
    markdownUrl: { type: "string", format: "uri" },
    apiUrl: { type: "string", format: "uri" },
    photos: { type: "array", items: { $ref: "#/components/schemas/Photo" } },
  },
}

const amenity = {
  type: "object",
  properties: {
    id: { type: "string" },
    title: { type: "string" },
    description: { type: "string" },
  },
}

const contact = {
  type: "object",
  properties: {
    whatsapp: { type: "string", format: "uri" },
    whatsappNumber: { type: "string" },
    instagram: { type: "string", format: "uri" },
    googleMaps: { type: "string", format: "uri" },
    directions: { type: "string", format: "uri" },
    howToBook: { type: "string" },
  },
}

const error = {
  type: "object",
  required: ["error"],
  properties: {
    error: {
      type: "object",
      required: ["status", "code", "message"],
      properties: {
        status: { type: "integer" },
        code: { type: "string" },
        message: { type: "string" },
        documentation: { type: "string", format: "uri" },
      },
    },
  },
}

const notFound = {
  description: "Unknown path or cabin slug.",
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/Error" } },
  },
}

export const GET: APIRoute = () =>
  jsonResponse({
    openapi: "3.1.0",
    info: {
      title: `${site.name} API`,
      version: "1.0.0",
      summary: "Read-only data about the cabins at Paradise Chapadmalal.",
      description:
        "Static JSON files with each cabin's capacity, highlights and photos. Content is in Spanish. There is no booking endpoint: availability and prices are confirmed by the hosts over WhatsApp (see contact.whatsapp).",
      contact: { name: site.name, url: SITE_URL },
    },
    servers: [{ url: SITE_URL }],
    paths: {
      "/api/cabanas.json": {
        get: {
          operationId: "listCabins",
          summary: "List the cabins",
          responses: {
            "200": {
              description:
                "All cabins with shared amenities, location and contact.",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      cabins: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Cabin" },
                      },
                      sharedAmenities: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Amenity" },
                      },
                      location: {
                        type: "object",
                        properties: {
                          locality: { type: "string" },
                          region: { type: "string" },
                          country: { type: "string" },
                          latitude: { type: "number" },
                          longitude: { type: "number" },
                        },
                      },
                      contact: { $ref: "#/components/schemas/Contact" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/cabanas/{slug}.json": {
        get: {
          operationId: "getCabin",
          summary: "Get one cabin",
          parameters: [
            {
              name: "slug",
              in: "path",
              required: true,
              schema: { type: "string", enum: cabins.map((c) => c.slug) },
            },
          ],
          responses: {
            "200": {
              description: "The cabin.",
              content: {
                "application/json": {
                  schema: {
                    allOf: [
                      { $ref: "#/components/schemas/Cabin" },
                      {
                        type: "object",
                        properties: {
                          sharedAmenities: {
                            type: "array",
                            items: { $ref: "#/components/schemas/Amenity" },
                          },
                          contact: { $ref: "#/components/schemas/Contact" },
                        },
                      },
                    ],
                  },
                },
              },
            },
            "404": notFound,
          },
        },
      },
    },
    components: {
      schemas: {
        Cabin: cabin,
        Photo: photo,
        Amenity: amenity,
        Contact: contact,
        Error: error,
      },
    },
  })
