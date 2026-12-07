// Datos estructurados schema.org (JSON-LD).

import { cabinPath, cabins, type Cabin } from "@/data/catalog"
import { amenities, site, SITE_URL, whatsappUrl } from "@/data/site"

const abs = (path: string) => new URL(path, SITE_URL).href
const BUSINESS_ID = `${SITE_URL}/#lodging`

const address = {
  "@type": "PostalAddress",
  addressLocality: site.location.locality,
  addressRegion: site.location.region,
  addressCountry: site.location.country,
}

const amenityFeatures = amenities.map((a) => ({
  "@type": "LocationFeatureSpecification",
  name: a.title,
  description: a.description,
  value: true,
}))

const occupancy = (cabin: Cabin) => ({
  "@type": "QuantitativeValue",
  minValue: 1,
  maxValue: cabin.maxGuests,
  unitText: "personas",
})

export function lodgingBusiness(imageUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": BUSINESS_ID,
    name: site.name,
    alternateName: site.legalName,
    description: site.description,
    url: `${SITE_URL}/`,
    image: imageUrl,
    foundingDate: String(site.foundingYear),
    address,
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.location.latitude,
      longitude: site.location.longitude,
    },
    hasMap: site.contact.googleMaps,
    telephone: `+${site.contact.whatsappNumber}`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "reservations",
      telephone: `+${site.contact.whatsappNumber}`,
      url: whatsappUrl,
      availableLanguage: ["es", "en"],
    },
    sameAs: [site.contact.instagram, site.contact.googleMaps],
    amenityFeature: amenityFeatures,
    containsPlace: cabins.map((c) => ({
      "@type": "Accommodation",
      "@id": `${abs(cabinPath(c.slug))}#accommodation`,
      name: c.name,
      url: abs(cabinPath(c.slug)),
      occupancy: occupancy(c),
    })),
    knowsLanguage: ["es", "en"],
  }
}

export function website() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: site.name,
    url: `${SITE_URL}/`,
    inLanguage: site.language,
    publisher: { "@id": BUSINESS_ID },
  }
}

export function cabinList() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Cabañas de ${site.name}`,
    itemListElement: cabins.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: abs(cabinPath(c.slug)),
      name: c.name,
    })),
  }
}

export function accommodation(cabin: Cabin, images: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Accommodation",
    "@id": `${abs(cabinPath(cabin.slug))}#accommodation`,
    name: cabin.name,
    description: cabin.summary,
    url: abs(cabinPath(cabin.slug)),
    image: images,
    occupancy: occupancy(cabin),
    amenityFeature: amenityFeatures,
    address,
    containedInPlace: { "@id": BUSINESS_ID },
  }
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  }
}
