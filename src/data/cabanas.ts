import type { ImageMetadata } from "astro";
import type { House } from "../scene/plan";

export interface Imagen {
  src: ImageMetadata;
  alt: string;
}

export interface Cabana {
  _id: House;
  nombre: string;
  nombreCompleto: string;
  slug: { current: string };
  capacidad: string;
  descripcion: string;
  portada: ImageMetadata;
  imagenes: Imagen[];
}

const fotos = import.meta.glob<{ default: ImageMetadata }>("/src/images/**/*.png", { eager: true });

function galeria(carpeta: string, lista: [string, string][]): Imagen[] {
  return lista.map(([archivo, alt]) => ({
    src: fotos[`/src/images/${carpeta}/${archivo}.png`].default,
    alt,
  }));
}

export const jardin = galeria("casa-paradise", [
  ["fogonero", "Fogonero de piedra y asientos de troncos en el jardín compartido"],
  ["IMG_5776", "Parrilla y mesa bajo la pérgola de madera"],
  ["portada", "Jardín y sauce frente a la galería de Casa Paradise"],
]);

const paradise = galeria("casa-paradise", [
  ["portada", "Casa Paradise vista desde el jardín"],
  ["IMG_5851", "Entrada por la galería de madera"],
  ["IMG_2949", "Living con sillones, televisor y mesa de comedor"],
  ["IMG_2955", "Rincón de estar junto al ventanal"],
  ["IMG_2953", "Cocina abierta con barra de madera"],
  ["IMG_5859", "Barra con tres banquetas frente a la cocina"],
  ["IMG_5865", "Cocina con horno, microondas y heladera"],
  ["IMG_3877", "Dormitorio con cama doble junto a la ventana"],
  ["IMG_5878", "Dormitorio con camas individuales y cuchetas"],
  ["IMG_5883", "Vista del segundo dormitorio y su placard"],
]);

const delMar = galeria("del-mar", [
  ["delmar", "Frente de la cabaña Del Mar y mesa en el jardín"],
  ["IMG_6552", "Entrada con escalones de madera y mesa al aire libre"],
  ["IMG_6553", "Hamaca paraguaya a la sombra de los árboles"],
  ["IMG_6554", "Planta baja con comedor, cocina y cama junto al ventanal"],
  ["IMG_6556", "Cocina equipada con horno, heladera y microondas"],
  ["IMG_6559", "Escalera de madera y acceso al baño"],
  ["IMG_6567", "Cama doble y ventana en la planta alta"],
]);

const rincon = galeria("rincon", [
  ["01rincon", "Cabaña Rincón entre árboles con una mesa de madera al aire libre"],
  ["IMG_6541", "Cama doble bajo el techo de madera blanca"],
  ["IMG_6542", "Dormitorio de la planta alta con vista al jardín"],
  ["IMG_3080", "Mesa para dos y lámpara de fibras naturales"],
  ["IMG_5080", "Cocina con mesada en L, microondas y horno"],
  ["IMG_1036", "Escalera de madera al dormitorio"],
  ["IMG_5081", "Baño con ducha y espejo amarillo"],
]);

function cabana(
  id: House,
  nombre: string,
  personas: number,
  descripcion: string,
  imagenes: Imagen[],
): Cabana {
  return {
    _id: id,
    nombre,
    slug: { current: id },
    capacidad: `${personas} personas`,
    nombreCompleto: id === "casa-paradise" ? nombre : `Cabaña ${nombre}`,
    descripcion,
    portada: imagenes[0].src,
    imagenes,
  };
}

export const cabanas = [
  cabana(
    "casa-paradise",
    "Casa Paradise",
    6,
    "Una casa de una planta con galería frente al sauce. Tiene dos dormitorios, un living amplio y una cocina con barra para compartir las comidas en familia.",
    [...paradise, ...jardin.slice(0, 2)],
  ),
  cabana(
    "del-mar",
    "Del Mar",
    4,
    "Una cabaña de dos plantas con dormitorio en el piso de arriba y cocina comedor abajo. Afuera, una mesa de madera y una hamaca a la sombra de los árboles.",
    delMar,
  ),
  cabana(
    "rincon",
    "Rincón",
    2,
    "Una cabaña entre los árboles, con cama doble en la planta alta. Abajo, la cocina y una pequeña mesa junto a la ventana invitan a desayunar de a dos.",
    rincon,
  ),
];

export function getCabanas(): Cabana[] {
  return cabanas;
}

export function getCabanaBySlug(slug: string): Cabana | undefined {
  return cabanas.find((cabana) => cabana.slug.current === slug);
}
