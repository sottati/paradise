// View from the street, looking into the lot. +Z runs toward the gate.
// Distances are illustrative metres. Each house faces its local +Z.
export type Point = [number, number, number];
export type Site = { x: number; z: number; turn: number; width: number; depth: number; height: number };

export const lot = { halfWidth: 10.55, back: -14.2, front: 13.3 };
export const gate = { x: 4.65, halfWidth: 1.88 };
export const street = { edge: lot.front + 1, width: 3.6 };
export const pergolaSite = { x: -6.62, z: 10.89, turn: Math.PI / 2, width: 3.544, depth: 3.78, height: 2.863 };
export const fire: Point = [-3.67, 0, 7.44];

export const sites = {
  'casa-paradise': { x: 0.4, z: 1.48, turn: 0, width: 14, depth: 5.48, height: 4.05 },
  'del-mar': { x: 3.48, z: -10.84, turn: 0, width: 5.8, depth: 4.3, height: 5.8 },
  rincon: { x: -6.24, z: -9.66, turn: Math.PI / 2, width: 6.1, depth: 4.25, height: 5.1 },
} satisfies Record<string, Site>;

export const doorX = { 'casa-paradise': -1.22, 'del-mar': 0.6, rincon: -0.743 };

export type House = keyof typeof sites;
export const houses = Object.keys(sites) as House[];

export function local(site: Site, x: number, z: number): Point {
  const sin = Math.sin(site.turn),
    cos = Math.cos(site.turn);
  return [site.x + x * cos + z * sin, 0, site.z - x * sin + z * cos];
}

export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
