// Arma el mensaje de consulta y el enlace de WhatsApp. Lo usan el formulario,
// las herramientas WebMCP y la documentación para agentes.

import { cabins, getCabin } from "@/data/catalog"
import { site, whatsappUrl } from "@/data/site"

export interface InquiryInput {
  cabin?: string
  checkIn?: string
  checkOut?: string
  guests?: number
  name?: string
  message?: string
}

export interface InquiryResult {
  ok: boolean
  errors: string[]
  warnings: string[]
  message: string
  whatsappUrl: string
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function formatDay(iso: string) {
  const [y, m, d] = iso.split("-")
  return `${d}/${m}/${y}`
}

export function buildInquiry(input: InquiryInput): InquiryResult {
  const errors: string[] = []
  const warnings: string[] = []
  const cabin = input.cabin ? getCabin(input.cabin) : undefined

  if (input.cabin && !cabin) {
    errors.push(
      `No existe la cabaña "${input.cabin}". Opciones: ${cabins.map((c) => c.slug).join(", ")}.`
    )
  }
  for (const [key, value] of [
    ["checkIn", input.checkIn],
    ["checkOut", input.checkOut],
  ] as const) {
    if (value && !ISO_DATE.test(value)) {
      errors.push(`${key} tiene que tener el formato AAAA-MM-DD.`)
    }
  }
  if (
    input.checkIn &&
    input.checkOut &&
    ISO_DATE.test(input.checkIn) &&
    ISO_DATE.test(input.checkOut) &&
    input.checkOut <= input.checkIn
  ) {
    errors.push("La fecha de salida tiene que ser posterior a la de llegada.")
  }
  if (input.guests !== undefined) {
    if (!Number.isInteger(input.guests) || input.guests < 1) {
      errors.push(
        "La cantidad de huéspedes tiene que ser un número entero mayor a 0."
      )
    } else if (cabin && input.guests > cabin.maxGuests) {
      warnings.push(
        `${cabin.name} recibe hasta ${cabin.maxGuests} personas. Consultá por otra cabaña o por más de una.`
      )
    }
  }

  const lines = [
    `Hola ${site.hosts}, quiero consultar disponibilidad en ${site.name}.`,
  ]
  if (input.name?.trim()) lines.push(`Mi nombre es ${input.name.trim()}.`)
  lines.push(`Cabaña: ${cabin ? cabin.name : "la que esté disponible"}.`)
  if (input.checkIn && input.checkOut) {
    lines.push(
      `Fechas: del ${formatDay(input.checkIn)} al ${formatDay(input.checkOut)}.`
    )
  } else if (input.checkIn) {
    lines.push(`Llegada: ${formatDay(input.checkIn)}.`)
  }
  if (input.guests) {
    lines.push(
      `Somos ${input.guests} ${input.guests === 1 ? "persona" : "personas"}.`
    )
  }
  if (input.message?.trim()) lines.push(input.message.trim())

  const message = lines.join("\n")
  return {
    ok: errors.length === 0,
    errors,
    warnings,
    message,
    whatsappUrl: `${whatsappUrl}?text=${encodeURIComponent(message)}`,
  }
}
