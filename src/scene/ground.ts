import {
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Mesh,
  MeshLambertMaterial,
  SRGBColorSpace,
  Vector3,
  type Group,
} from 'three';
import { doorX, fire, gate, houses, local, lot, random, sites, street, type House } from './plan';
import { TAU } from './model';

const diameter = 62;
const resolution = 2048;
const scale = resolution / diameter;
function doorstep(id: House) {
  const site = sites[id];
  const [x, , z] = local(site, doorX[id], site.depth / 2 + 0.55);
  return [x, z];
}

const paths = [
  // A fork inside the gate leads to the porch and the passage on the right.
  [
    [gate.x, street.edge + 0.32],
    [gate.x, lot.front],
    [4.38, 11.3],
    [2.51, 8.85],
    [-0.42, 6.53],
    doorstep('casa-paradise'),
  ],
  [
    [4.38, 11.3],
    [5.91, 10.04],
    [8.58, 8.35],
    [8.94, 4.06],
    [8.76, -1.53],
    [7.32, -3.4],
    [4.38, -4.01],
    [1.24, -4.21],
    [-2.32, -5.32],
    [-3.02, -7.92],
    doorstep('rincon'),
  ],
  [[1.24, -4.21], [2.86, -5.09], [3.78, -6.34], doorstep('del-mar')],
];

/** A single mipmapped canvas holds the lawn, gravel, contact shadows and
 * ambient occlusion. No texture downloads or per-frame painting required. */
export function ground(root: Group) {
  const rng = random(519);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(resolution / 2, resolution / 2);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#9da95b';
  ctx.fillRect(-31, -31, diameter, diameter);

  function patch(x: number, z: number, rx: number, rz: number, tint: string, turn = 0) {
    ctx.save();
    ctx.translate(x, z);
    ctx.rotate(-turn);
    ctx.scale(rx, rz);
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fill.addColorStop(0, tint);
    fill.addColorStop(1, 'transparent');
    ctx.fillStyle = fill;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function shadow(x: number, z: number, rx: number, rz: number, turn = 0) {
    patch(x, z, rx, rz, '#25301db0', turn);
  }

  const shades = ['#9a8f4670', '#d3bf6a75', '#dfc97b61', '#586f3d8a', '#6284408f', '#90a95e90'];
  patch(1, 1, 16, 13, '#becf70af');
  for (let i = 0; i < 1100; i++) {
    const d = rng() ** 2 * 2.95 + 0.12;
    patch((rng() - 0.5) * 44, (rng() - 0.5) * 42, d, d * 0.65, shades[i % shades.length], rng() * TAU);
  }

  const trails: Vector3[] = [];
  ctx.lineCap = ctx.lineJoin = 'round';
  paths.forEach((points, index) => {
    const line = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z))).getSpacedPoints(60);
    const width = index === 0 ? 1.22 : 0.89;
    trails.push(...line);
    ctx.beginPath();
    line.forEach(({ x, z }) => ctx.lineTo(x, z));
    for (const [extra, tint] of [
      [0.48, '#c1ad6870'],
      [0.21, '#cfb478a9'],
      [0.05, '#cbac79'],
      [-0.05, '#edd096'],
    ] as const) {
      ctx.strokeStyle = tint;
      ctx.lineWidth = width + extra;
      ctx.stroke();
    }
    // An uneven edge plus individual pieces of gravel at closer zoom.
    for (let i = 0; i < 2600; i++) {
      const { x, z } = line[Math.floor(rng() * line.length)];
      const r = rng() * 0.059 + 0.018;
      const a = rng() * TAU,
        d = width * (0.36 + rng() * 0.273);
      ctx.fillStyle = i % 2 === 0 ? '#edd3a2b8' : '#b9996b6e';
      ctx.fillRect(x + Math.sin(a) * d, z + Math.cos(a) * d, r * 1.4, r);
    }
  });

  // Compacted sand street, with two wheel tracks and a broken grassy verge.
  ctx.fillStyle = '#c69d71';
  ctx.fillRect(-31, street.edge, diameter, street.width);
  for (const side of [-1, 1]) {
    const middle = street.edge + street.width / 2;
    for (let i = 0; i < 950; i++) {
      const x = (rng() - 0.5) * diameter;
      const z = middle + (side * street.width) / 2;
      patch(x, z, 0.58, 0.14 + rng() * 0.36, '#caab72ae');
      patch(x, middle + side * 0.81 + Math.sin(x * 0.49) * 0.09, 0.84, 0.18 + rng() * 0.34, '#f5d59f56');
      ctx.fillStyle = i % 2 ? '#87654466' : '#fde2a288';
      ctx.fillRect(x, street.edge + rng() * street.width, 0.13, 0.056);
    }
  }

  // Sand and small gravel around the fire pit.
  patch(fire[0], fire[2], 2.83, 2.59, '#d4ae6be6');
  shadow(fire[0], fire[2], 1.7, 1.7);

  for (const id of houses) {
    const { x, z, width, depth, turn } = sites[id];
    shadow(x, z, width * 0.91, depth, turn);
    for (const side of [-1, 1]) {
      const at = local(sites[id], 0, (side * depth) / 2);
      shadow(at[0], at[2], width * 0.813, 1.46, turn);
    }
  }

  const plane = new Mesh(new CircleGeometry(diameter / 2, 112), new MeshLambertMaterial());
  plane.rotation.x = -Math.PI / 2;
  plane.receiveShadow = true;
  root.add(plane);

  return {
    shadow,
    onPath(x: number, z: number) {
      if (z > street.edge && z < street.edge + street.width) return true;
      return trails.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 0.375);
    },
    finish() {
      // Fine colour variation keeps the lawn and paths tactile at every scale.
      const area = Math.floor(38 * scale),
        start = (resolution - area) >> 1;
      const pixels = ctx.getImageData(start, start, area, area);
      const data = pixels.data;
      for (let i = 0; i < data.length; i += 4) {
        const grain = (rng() - 0.5) * 28;
        data[i] += grain;
        data[i + 1] += grain;
        data[i + 2] += grain;
      }
      ctx.putImageData(pixels, start, start);
      const tex = new CanvasTexture(canvas);
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = 4;
      plane.material.map = tex;
    },
  };
}

export type Ground = ReturnType<typeof ground>;
