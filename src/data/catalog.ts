// Catálogo de cabañas sin imágenes, apto para el navegador.
// Las fotos viven en `photos.ts`, que sólo se usa en el servidor.

export type CabinSlug = "casa-paradise" | "del-mar" | "rincon"

export interface Cabin {
  slug: CabinSlug
  name: string
  /** Nombre corto para el menú. */
  shortName: string
  maxGuests: number
  summary: string
  /** Lo que muestran las fotos, sin suponer datos que la familia no confirmó. */
  highlights: string[]
}

export const cabins: Cabin[] = [
  {
    slug: "casa-paradise",
    name: "Casa Paradise",
    shortName: "Casa Paradise",
    maxGuests: 6,
    summary:
      "La cabaña más grande, para hasta 6 personas. Living con Smart TV, cocina con desayunador y galería frente al jardín.",
    highlights: [
      "Hasta 6 personas",
      "Living con sillones y Smart TV",
      "Cocina con desayunador y banquetas",
      "Dormitorio con cama doble y dormitorios con cuchetas",
      "Galería frente al jardín compartido",
    ],
  },
  {
    slug: "del-mar",
    name: "Cabaña Del Mar",
    shortName: "Del Mar",
    maxGuests: 4,
    summary:
      "Cabaña de madera para hasta 4 personas, con dormitorio en entrepiso, cocina equipada y patio con hamaca paraguaya.",
    highlights: [
      "Hasta 4 personas",
      "Dormitorio en entrepiso con cama doble",
      "Ambiente principal con comedor y cama de una plaza",
      "Cocina con horno, heladera y microondas",
      "Patio con mesa de picnic y hamaca paraguaya",
    ],
  },
  {
    slug: "rincon",
    name: "Cabaña Rincón",
    shortName: "Rincón",
    maxGuests: 2,
    summary:
      "Cabaña de dos plantas para hasta 2 personas, con dormitorio arriba, comedor y cocina en planta baja.",
    highlights: [
      "Hasta 2 personas",
      "Dos plantas unidas por una escalera de madera",
      "Dormitorio con cama doble",
      "Cocina con anafe, bacha y microondas",
      "Baño completo",
    ],
  },
]

export const cabinPath = (slug: CabinSlug) => `/cabanas/${slug}`

export function getCabin(slug: string): Cabin | undefined {
  return cabins.find((cabin) => cabin.slug === slug)
}

export const guestsLabel = (n: number) =>
  `Hasta ${n} ${n === 1 ? "persona" : "personas"}`
