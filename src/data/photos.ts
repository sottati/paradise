// Fotos de cada cabaña, en orden editorial: la primera es la portada.
// Sólo para el servidor: importar imágenes en el navegador enviaría los PNG
// originales.

import type { ImageMetadata } from "astro"
import type { CabinSlug } from "./catalog"

import cpPortada from "../images/casa-paradise/portada.png"
import cp2949 from "../images/casa-paradise/IMG_2949.png"
import cp2953 from "../images/casa-paradise/IMG_2953.png"
import cp2955 from "../images/casa-paradise/IMG_2955.png"
import cp3877 from "../images/casa-paradise/IMG_3877.png"
import cp5776 from "../images/casa-paradise/IMG_5776.png"
import cp5851 from "../images/casa-paradise/IMG_5851.png"
import cp5859 from "../images/casa-paradise/IMG_5859.png"
import cp5865 from "../images/casa-paradise/IMG_5865.png"
import cp5878 from "../images/casa-paradise/IMG_5878.png"
import cp5883 from "../images/casa-paradise/IMG_5883.png"
import cpFogonero from "../images/casa-paradise/fogonero.png"

import dmPortada from "../images/del-mar/delmar.png"
import dm6552 from "../images/del-mar/IMG_6552.png"
import dm6553 from "../images/del-mar/IMG_6553.png"
import dm6554 from "../images/del-mar/IMG_6554.png"
import dm6556 from "../images/del-mar/IMG_6556.png"
import dm6559 from "../images/del-mar/IMG_6559.png"
import dm6567 from "../images/del-mar/IMG_6567.png"

import rPortada from "../images/rincon/01rincon.png"
import r1036 from "../images/rincon/IMG_1036.png"
import r3080 from "../images/rincon/IMG_3080.png"
import r5080 from "../images/rincon/IMG_5080.png"
import r5081 from "../images/rincon/IMG_5081.png"
import r6541 from "../images/rincon/IMG_6541.png"
import r6542 from "../images/rincon/IMG_6542.png"

export interface Photo {
  src: ImageMetadata
  alt: string
}

export const heroPhoto: Photo = {
  src: cpPortada,
  alt: "Cabaña de madera con galería frente a un jardín de césped y un sauce, en Paradise Chapadmalal",
}

export const gardenPhoto: Photo = {
  src: cpFogonero,
  alt: "Jardín compartido con fogonero de piedra rodeado de troncos para sentarse y, al fondo, una pérgola con mesa entre árboles",
}

export const photos: Record<CabinSlug, Photo[]> = {
  "casa-paradise": [
    {
      src: cpPortada,
      alt: "Frente de Casa Paradise: cabaña de madera con galería, césped y un sauce",
    },
    {
      src: cp2949,
      alt: "Living con sillones, mesa ratona, comedor y Smart TV sobre una pared de madera",
    },
    {
      src: cp2953,
      alt: "Cocina con desayunador de madera, banquetas y heladera",
    },
    {
      src: cp2955,
      alt: "Sala de estar con sillones a rayas, mesa ratona de madera y desayunador con banquetas",
    },
    {
      src: cp3877,
      alt: "Dormitorio con cama doble junto a una ventana",
    },
    {
      src: cp5878,
      alt: "Dormitorio con cucheta y cama individual junto a la ventana",
    },
    {
      src: cp5883,
      alt: "Dormitorio con placard de madera y cucheta",
    },
    {
      src: cp5859,
      alt: "Cocina con desayunador, banquetas, heladera y anafe",
    },
    {
      src: cp5865,
      alt: "Cocina equipada con horno, microondas y mesada",
    },
    {
      src: cp5851,
      alt: "Entrada de la cabaña desde el deck de madera, con vista al interior",
    },
    {
      src: cp5776,
      alt: "Parrilla bajo una pérgola en el jardín, con mesa y bancos de madera",
    },
    gardenPhoto,
  ],
  "del-mar": [
    {
      src: dmPortada,
      alt: "Frente de la cabaña Del Mar, de madera, con un árbol de hojas rojizas",
    },
    {
      src: dm6554,
      alt: "Ambiente principal con comedor, cama de una plaza y cocina",
    },
    {
      src: dm6556,
      alt: "Cocina con horno, heladera, microondas y mesada",
    },
    {
      src: dm6567,
      alt: "Dormitorio en el entrepiso con cama doble y baranda de madera",
    },
    {
      src: dm6559,
      alt: "Escalera de madera hacia el entrepiso y baño en planta baja",
    },
    {
      src: dm6552,
      alt: "Patio con mesa de picnic y hamaca paraguaya entre árboles",
    },
    {
      src: dm6553,
      alt: "Hamaca paraguaya colgada sobre un patio de piedras",
    },
  ],
  rincon: [
    {
      src: rPortada,
      alt: "Frente de la cabaña Rincón, de dos plantas, entre árboles",
    },
    {
      src: r6541,
      alt: "Dormitorio con cama doble, ventana al jardín y toallas sobre la cama",
    },
    {
      src: r6542,
      alt: "Dormitorio en el piso superior con cama doble, cama individual y escalera",
    },
    {
      src: r3080,
      alt: "Comedor con mesa para dos junto a la ventana, visto desde arriba",
    },
    {
      src: r5080,
      alt: "Cocina con anafe, bacha, microondas y estante",
    },
    {
      src: r5081,
      alt: "Baño con lavatorio, espejo amarillo e inodoro",
    },
    {
      src: r1036,
      alt: "Escalera de madera hacia el piso superior",
    },
  ],
}
