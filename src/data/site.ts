// Datos del negocio. Este módulo no importa imágenes, así que se puede usar
// tanto en el servidor (páginas, markdown, JSON) como en el navegador (WebMCP).

export const SITE_URL = "https://paradisechapadmalal.com"

export const site = {
  name: "Paradise Chapadmalal",
  legalName: "Cabañas Paradise Chapadmalal",
  tagline: "Cabañas de mar entre el campo y el mar",
  description:
    "Tres cabañas de madera en Chapadmalal, Buenos Aires, para 2, 4 y 6 personas. Jardín compartido con parrilla y fogonero, Wi-Fi por fibra óptica y atención de sus dueños.",
  language: "es-AR",
  foundingYear: 2019,
  hosts: "Viví y Pato",
  location: {
    locality: "Chapadmalal",
    region: "Buenos Aires",
    country: "AR",
    countryName: "Argentina",
    latitude: -38.1759253,
    longitude: -57.6533759,
  },
  contact: {
    whatsappNumber: "541151837928",
    whatsappDisplay: "+54 11 5183-7928",
    instagram: "https://www.instagram.com/paradisechapadmalal/",
    instagramHandle: "@paradisechapadmalal",
    googleMaps:
      "https://www.google.com/maps/place/Caba%C3%B1as+Paradise+Chapadmalal/@-38.1759253,-57.6533759,17z/data=!4m8!3m7!1s0x95851d1592f6455b:0x4565673369ada6ae!8m2!3d-38.1759253!4d-57.6533759!9m1!1b1!16s%2Fg%2F11hf4gg4_f",
    googleMapsDirections:
      "https://www.google.com/maps/dir/?api=1&destination=-38.1759253,-57.6533759",
  },
} as const

export const whatsappUrl = `https://wa.me/${site.contact.whatsappNumber}`

export interface Amenity {
  id: string
  title: string
  description: string
}

export const amenities: Amenity[] = [
  {
    id: "servicios",
    title: "Atención de sus dueños",
    description:
      "Viví y Pato atienden el lugar. Hay servicio de blanco y servicio de limpieza opcional.",
  },
  {
    id: "parrilla",
    title: "Parrilla y fogonero",
    description:
      "Espacio de uso común para hacer asados o comidas y disfrutar de fogones entre amigos.",
  },
  {
    id: "seguridad",
    title: "Predio cerrado",
    description:
      "Cerco natural, cámaras de seguridad grabando 24/7, iluminación con sensor de movimiento y alarma individual en cada cabaña.",
  },
  {
    id: "wifi",
    title: "Wi-Fi",
    description:
      "Fibra óptica e internet satelital para hacer home office desde cualquiera de las cabañas.",
  },
  {
    id: "tv",
    title: "Smart TV",
    description:
      "Televisión satelital 100 % digital y televisores Smart para usar aplicaciones de streaming.",
  },
]

export const gardenText =
  "El jardín de uso común tiene plantas, árboles, parrilla y fogonero, un ambiente rodeado de naturaleza para compartir entre los huéspedes. Nuestro propósito es brindar un trato cercano, un ambiente relajado y familiar."

export interface Review {
  author: string
  rating: number
  text: string
  language: "es" | "en"
}

// Valores copiados de la ficha de Google Maps. Actualizar `checkedOn` cuando
// se revisen otra vez.
export const reviewsSummary = {
  rating: 4.8,
  count: 80,
  checkedOn: "2026-11-11",
  source: "Google Maps",
  summary:
    "La gente dice que estas cabañas están completamente equipadas, son cómodas y están bien mantenidas, con instalaciones de calidad como parrillas y parques espaciosos. Mencionan la excelente ubicación, destacando su proximidad a la playa y a diversas atracciones locales. Aprecian al personal atento y cálido, que ofrece recomendaciones útiles y los hace sentir como en casa.",
  summaryAttribution: "Resumido con Gemini en Google Maps",
}

export const reviews: Review[] = [
  {
    author: "Facundo Mones Ruiz",
    rating: 5,
    language: "es",
    text: "Las cabañas increíbles y los anfitriones mucho más. Vivi y Pato unos genios. Siempre estuvieron atentos y predispuestos para todo lo que necesitamos. (Eso es muy difícil de encontrar). Con respecto a las cabañas, la experiencia fue muy linda. Cómodas, equipadas y cuentan con un jardín hermoso. Otro dato a destacar, es la excelente ubicación en la que se encuentran las mismas. A cuatro cuadras de cruz del sur y a cinco cuadras de una zona de almacenes y restaurantes. Experiencia 10/10 que ya quiero volver a vivir.",
  },
  {
    author: "Catalina Contepomi",
    rating: 5,
    language: "es",
    text: "Fui con mi grupo de amigas a la cabaña de 6 y todo estuvo impecable!! el espacio es muy cómodo y muy lindo. El jardín es un espacio muy grande y clave para los momentos en los que compartíamos con los otros grupos de amigas de las otras cabañas. Viví y Pato fueron muy atentos a cada detalle. Era nuestra primera vez en chapa y nos recomendaron un montón de cosas para hacer. Nos hicieron sentir muy cómodas y cuidadas. La ubicación es la mejor ubicación que se puede tener, se puede hacer todo caminando.",
  },
  {
    author: "Reed",
    rating: 5,
    language: "en",
    text: "Very nice hosts and nice cabañas. Patricio lent me one of his surfboards to use and they were super helpful with recommendations of places to go and the various beaches. They even gave us a ride to the estacion omnibus when we left. Recommend!",
  },
  {
    author: "Marcelo Valerio",
    rating: 5,
    language: "es",
    text: "Excelente lugar para descansar, desconectarse y conectarse con la naturaleza. Las cabañas buenísimas, equipadas y todo lo necesario para disfrutar de la estadía. Estuve ahí con mi mujer y la pasamos bárbaros, con ganas de volver nuevamente. Los dueños Pato y Viví, super divinos y con una energía maravillosa y muy amables, gracias por todo, volveremos.",
  },
  {
    author: "Tahiel Tomasini",
    rating: 5,
    language: "es",
    text: "Súper cómodas, te hacían sentir como en casa, perfectas para descansar y desconectarse. La decoración era hermosa, con detalles rústicos y acogedores que les daban un aire especial. Además, la ubicación era ideal, permitiéndote disfrutar de la naturaleza o explorar los alrededores con facilidad. Un lugar perfecto para relajarse y disfrutar la naturaleza.",
  },
  {
    author: "Joha Brauchler",
    rating: 5,
    language: "es",
    text: "Alquilé este espacio para brindar los retiros y fue algo mágico! Nos sentimos todo el tiempo no solo en Cabañas, sino en un hogar con calidez y con amor en cada detalle. Viví y pato, los dueños, súper atentos y amorosos. Tienen un jardín hermoso donde se puede disfrutar de la tranquilidad y sonido de los pájaros. Ideal para compartir momentos. Vamos a volver por más!",
  },
]

export interface Reel {
  id: string
  title: string
}

export const reels: Reel[] = [
  { id: "DDe7CMVR5dP", title: "Reel de Instagram de Paradise Chapadmalal 1" },
  { id: "DFX84JUR3G_", title: "Reel de Instagram de Paradise Chapadmalal 2" },
  { id: "CzYaTLPrh3e", title: "Reel de Instagram de Paradise Chapadmalal 3" },
]

export const reelUrl = (id: string) => `https://www.instagram.com/reel/${id}/`

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`))
}
