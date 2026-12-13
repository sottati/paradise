import { CanvasTexture, Color, DoubleSide, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { gate, houses, local, lot, random, sites, street, type Point } from './plan';
import { Model, pi, TAU } from './model';
import type { Ground } from './ground';

const bark = [0x694324, 0x573b2d, 0x54372a, 0x755338];
const olive = [0x819445, 0x899e51, 0x638549, 0x7b924d, 0x537744];
const cypress = [0x416348, 0x38624b, 0x476d4a, 0x537543, 0x67874c];
const leaves = [0x516d3e, 0x789542, 0x7b913d, 0x586d2d, 0x456845, 0x486b44, 0x5b834e, 0x9cac56];
const bloom = [0xead6ac, 0xe08e5b, 0xeaa173, 0xe9c978, 0xc49fd5, 0xedf1cf];
const color = new Color();

function tint(base: number, gain: number) {
  return color.setHex(base).multiplyScalar(gain).getHex();
}

/** Paint a few types of leafy sprig once. Crossed sprays soften the edges
 * of solid crowns without modelling thousands of individual leaves. */
function sprig(dusk: { value: number }, type: 'branch' | 'willow' | 'grass' | 'flowers') {
  const canvas = document.createElement('canvas');
  const rng = random(313);
  const n = (canvas.width = canvas.height = 256);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(n, n);
  function oval(x: number, y: number, w: number, h: number, angle: number, grey: number) {
    ctx.fillStyle = 'rgb(' + grey + ',' + grey + ',' + grey + ')';
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, angle, 0, TAU);
    ctx.fill();
  }

  if (type === 'branch') {
    for (let i = 0; i < 270; i++) {
      const r = Math.sqrt(rng()) * 0.437,
        a = rng() * TAU;
      const x = 0.5 + Math.sin(a) * r,
        y = 0.5 + Math.cos(a) * r;
      const c = 175 + rng() * 74 + (0.6 - y) * 42;
      oval(x, y, 0.029 + rng() * 0.026, 0.038 + rng() * 0.042, a, c);
    }
  } else if (type === 'willow') {
    for (let i = 0; i < 13; i++) {
      const a = rng() * TAU;
      const h = rng() * 0.48 + 0.49;
      for (let y = 0; y < h; y += 0.013) {
        const x = 0.06 + 0.07 * i + Math.sin(5 * y + a) * 0.046;
        oval(x, y, 0.018, 0.035, rng() - 0.5, 166 + rng() * 85);
      }
    }
  } else {
    for (let i = 0; i < (type === 'flowers' ? 15 : 36); i++) {
      const height = 0.32 + rng() * 0.64;
      const center = 0.5 + (rng() - 0.5) * 0.48;
      const spread = (rng() - 0.5) * 0.48;
      const top = center + spread;
      const gradient = ctx.createLinearGradient(0, 0, 0, 1);
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(1, '#c1c1c1');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(center, 1);
      ctx.quadraticCurveTo(center, 1 - height * 0.63, top, 1 - height);
      ctx.quadraticCurveTo(center + 0.029, 1 - height * 0.58, center + 0.023, 1);
      ctx.fill();
      if (type === 'flowers') {
        for (let j = 0; j < 5; j++)
          oval(top + (rng() - 0.5) * 0.078, 1 - height + rng() * 0.085, 0.037, 0.035, 0, 190 + rng() * 65);
      }
    }
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const material = new MeshBasicMaterial({ map, side: DoubleSide, alphaTest: 0.47 });
  // Light the leaf clusters per vertex. The light direction is fixed, so a
  // fragment does not need to sample the shadow map for every overlapping leaf.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.twilight = dusk;
    shader.vertexShader =
      'uniform float twilight;\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `
      #include <color_vertex>
      vec3 n = normalize(vec3(0., 1., 0.) + mat3(instanceMatrix) * vec3(position.xy, .21));
      float sun = max(0.,dot(n, normalize(vec3(-22.,19.,9.))));
      float height = instanceMatrix[3].y;
      float open = smoothstep(.18, 3.8, height);
      vec3 day = vec3(.337,.425,.445) + sun * vec3(1.12,.843,.46) * (.57 + .46*open);
      vec3 dusk = vec3(.115,.122,.217) + sun * vec3(.095,.044,.023);
      vColor.rgb *= mix(day,dusk,twilight);
    `,
      );
  };
  return material;
}

export function planting(m: Model, lawn: Ground) {
  const branch = sprig(m.night, 'branch'),
    grass = sprig(m.night, 'grass'),
    flowers = sprig(m.night, 'flowers'),
    strands = sprig(m.night, 'willow');
  const random = () => m.rng();
  const between = (a: number, b: number) => m.range(a, b);

  function crown([x, y, z]: Point, w: number, h: number, shade: number, detail: number) {
    m.oval(
      [x, y - h * 0.08, z],
      [w * 0.703, h * 0.693, w * 0.703],
      tint(shade, 0.72),
      [0.06, x, 0.05],
      detail > 10 ? 1 : 0,
    );
    const start = random() * pi;
    for (let i = 0; i < detail; i++) {
      const a = start + i * 2.4;
      const elevation = Math.acos(1 - (1.925 * (i + 0.5)) / detail);
      const d = w * 0.73 * Math.sin(elevation);
      const size = between(0.89, 1.22);
      const p: Point = [x + Math.sin(a) * d, y + Math.cos(elevation) * h * 0.66, z + Math.cos(a) * d];
      const gain = between(1.04, 1.53) * (1 + 0.245 * Math.cos(elevation));
      m.spray(p, w * size, h * 1.09 * size, [elevation - pi / 2, a, between(-0.37, 0.37)], tint(shade, gain), branch);
    }
  }

  function tree(
    x: number,
    z: number,
    height: number,
    radius: number,
    type: 'pine' | 'tree' | 'willow' | 'plum' = 'tree',
    far = false,
  ) {
    const pine = type === 'pine',
      willow = type === 'willow';
    const shade = willow ? 0x93a644 : type === 'plum' ? 0x913f45 : m.pick(pine ? cypress : olive);
    const trunk = m.pick(bark);
    const bend = between(-0.32, 0.32);
    const fork: Point = [x + bend, height * (pine ? 0.52 : 0.32), z];
    const width = height * 0.035;
    lawn.shadow(x, z, radius * 1.5, radius * 1.4);
    m.rod([x, -0.15, z], fork, width * 1.38, trunk, 0.65);
    if (!far) {
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5;
        m.rod(
          [x, 0.62, z],
          [x + Math.sin(a) * width * 2.95, -0.09, z + Math.cos(a) * width * 2.95],
          width * 0.86,
          trunk,
          0.25,
          5,
        );
      }
    }
    const count = far ? 5 : willow ? 9 : 8;
    const offset = between(0, TAU);
    for (let i = 0; i < count; i++) {
      const a = offset + i * 2.4;
      const q = i / (count - 1);
      const spread = radius * Math.sqrt(1 - q) * between(0.54, 0.94);
      const top = height * (pine ? 0.64 + 0.28 * q : 0.58 + 0.28 * q);
      const end: Point = [x + Math.sin(a) * spread + bend, top, z + Math.cos(a) * spread];
      const split: Point = [
        x + Math.sin(a) * spread * 0.73 + bend,
        fork[1] + (top - fork[1]) * 0.58,
        z + Math.cos(a) * spread * 0.7,
      ];
      const r = radius * between(0.48, 0.68);
      m.rod(fork, split, width * 0.56, trunk, 0.65, 6);
      m.rod(split, end, width * 0.37, trunk, 0.35, 6);
      crown(end, r, r * (pine ? 0.597 : 0.98), tint(shade, 0.74 + q * 0.61 + between(-0.11, 0.18)), far ? 7 : 19);
      if (willow) {
        for (let j = 0; j < 10; j++) {
          const angle = a + (j * TAU) / 10,
            length = between(2.3, 4.25);
          m.spray(
            [end[0] + Math.sin(angle) * r, top - length * 0.41, end[2] + Math.cos(angle) * r],
            between(0.71, 1.44),
            length,
            [-0.1, angle, between(-0.13, 0.13)],
            tint(shade, between(0.9, 1.52)),
            strands,
          );
        }
      }
    }
  }

  // Keep the two long sides wooded, with an open view from the road.
  for (let i = 0; i < 62; i++) {
    const angle = (i / 62) * TAU;
    const distance = between(19.3, 24.3);
    const x = Math.sin(angle) * distance,
      z = Math.cos(angle) * distance;
    if (z > lot.front) continue;
    const low = z < lot.back;
    const h = low ? between(1.74, 3.18) : between(3.42, 6.13);
    tree(x, z, h, h * between(0.31, 0.51), random() < 0.55 ? 'pine' : 'tree', true);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const z = i * 2.1 - 15;
      tree(side * between(13.1, 17.6), z, between(3.61, 6.31), between(2.12, 3.04), i % 3 === 0 ? 'tree' : 'pine');
    }
    tree(side * 11.25, -12.6, 5.34, 2.64, 'pine');
    tree(side * 8.98, -14.41, 4.89, 2.38);
    tree(side * 11.83, -1.7, 6.8, 2.87, 'pine');
    tree(side * 12.57, 10.31, 4.85, 2.42);
    tree(side * 14.87, 12.68, 4.35, 2.87, 'pine');
  }
  tree(7.87, 6.14, 6.33, 2.07, 'willow');
  tree(-10.42, 10.72, 5.4, 1.92);
  tree(-9.18, 1.25, 5.45, 2.22, 'plum');
  tree(-10.8, -7.4, 5.35, 1.89, 'pine');
  tree(-1.62, -13.95, 5.43, 2.4, 'pine');
  tree(-8.27, -5.49, 3.67, 1.26);
  tree(0.35, -8.17, 4.3, 1.43, 'plum');
  tree(10.63, -8.32, 5.87, 2.15);
  tree(11.42, 4.58, 5.85, 2.6, 'pine');

  function shrub(x: number, z: number, r: number, shade = m.pick(leaves)) {
    lawn.shadow(x, z, r * 1.68, r * 1.54);
    crown([x, r * 0.432, z], r, r * between(0.65, 0.96), shade, 8);
  }

  function tuft(x: number, z: number, size: number, flowering = false, shade = m.pick(leaves)) {
    const mat = flowering ? flowers : grass;
    const a = random() * pi;
    for (let j = 0; j < 2; j++) {
      m.spray([x, size * 0.43, z], size * 1.09, size, [-0.2, a + (pi / 2) * j, 0], shade, mat);
    }
  }

  function border(x: number, z: number, radius: number, count = 12) {
    const shade = m.pick(bloom);
    shrub(x, z, 0.64 * radius);
    for (let j = 0; j < count; j++) {
      const a = (j * TAU) / count,
        dist = radius * between(0.37, 1.22);
      const dx = x + Math.cos(a) * dist,
        dz = z + Math.sin(a) * dist;
      if (lawn.onPath(dx, dz)) continue;
      const size = radius * between(0.35, 0.83);
      tuft(dx, dz, size);
      if (j % 3 === 0) tuft(dx + 0.06, dz + 0.04, size * 1.05, true, shade);
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 57; i++) {
      const z = between(lot.back - 2, lot.front);
      shrub(side * between(10.6, 16.53), z, between(0.88, 2.17));
    }
    for (let i = 0; i < 24; i++) {
      border(side * between(9.73, 10.42), between(lot.back, lot.front), between(0.56, 1.01));
    }
  }
  for (let i = 0; i < 35; i++) {
    shrub(between(-12, 12), lot.back - between(0, 2), between(0.87, 1.87));
  }

  for (const id of houses) {
    const house = sites[id];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const [x, , z] = local(house, side * (house.width / 2 + 0.28), (i / 5 - 0.5) * house.depth);
        border(x, z, between(0.46, 0.92), 7);
      }
      const [x, , z] = local(house, side * (house.width / 2 - 0.45), house.depth / 2 + 0.41);
      border(x, z, 0.84);
    }
  }
  for (const [x, z, r] of [
    [-8.71, 2.96, 1.32],
    [-8.16, 3.68, 0.85],
    [-7.48, 3.96, 0.71],
    [-8.04, -5.63, 0.72],
    [-1.68, -7.23, 0.92],
    [-1.02, -6.26, 0.86],
    [-0.59, -5.74, 0.69],
    [0.24, -5.4, 0.61],
    [5.73, -7.52, 0.89],
    [7.51, 6.77, 0.86],
    [6.81, 6.07, 0.68],
    [7.34, 5.46, 1.01],
    [8.88, 12.91, 1.13],
    [-8.66, 12.89, 1.04],
    [-3.23, 11.93, 0.72],
  ])
    border(x, z, r, 19);

  for (let i = 0; i < 2200; i++) {
    const x = between(-13, 13),
      z = between(-14, 19);
    if (lawn.onPath(x, z)) continue;
    const small = Math.abs(x) < 9 && z < lot.front;
    const h = between(0.075, small ? 0.22 : 0.403);
    const flower = random() < 0.042;
    m.spray(
      [x, h * 0.44, z],
      h * 1.45,
      h,
      [-0.24, random() * pi, 0],
      flower ? 0xffe4ad : m.pick([0x9ca74a, 0xbac477, 0xb7b660, 0x88913f]),
      flower ? flowers : grass,
    );
  }

  // Low blue agapanthus beneath the windows and alongside the garden gate.
  function lilyBed(x: number, z: number, size: number) {
    lawn.shadow(x, z, size * 0.67, size * 0.6);
    for (let k = 0; k < 5; k++) {
      tuft(x + between(-0.2, 0.2), z + between(-0.2, 0.2), size * between(0.5, 0.73));
      const head: Point = [x + between(-0.31, 0.31), size * between(0.58, 0.89), z + between(-0.21, 0.21)];
      m.rod([x, 0, z], head, 0.014, 0x618032, 1, 4);
      const blue = m.pick([0xabacf0, 0x889cde, 0xd3cbff, 0xf1efe1]);
      const r = size * between(0.078, 0.122);
      m.oval(head, [r, r, r], blue);
      m.oval([head[0] - r * 0.46, head[1] + r * 0.5, head[2]], [r * 0.67, r * 0.58, r * 0.67], tint(blue, 1.4));
    }
  }
  for (let i = 0; i < 12; i++) {
    const [x, , z] = local(sites['casa-paradise'], 1.22 + i * 0.43, 3.26);
    lilyBed(x, z, between(0.73, 1.03));
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      lilyBed(gate.x + side * (gate.halfWidth + 0.18 + i * 0.43), lot.front - between(0.23, 0.68), between(0.69, 1.07));
    }
  }
  for (let i = 0; i < 7; i++) lilyBed(-9.94, 4.45 + i * 0.61, between(0.91, 1.15));

  // Continue the grove beyond both fences, even on very wide screens.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 22; i++) {
      const z = between(-13, 12.1);
      const x = Math.sqrt(27 ** 2 - z ** 2) - between(0, 6.45);
      tree(side * x, z, between(3.12, 5.44), between(2.12, 3.43), 'pine', true);
      shrub(side * (x - 1.37), z + 0.65, between(1.33, 2.73));
    }
  }

  // Grass and pines on the opposite side of the street.
  for (let i = 0; i < 36; i++) {
    const x = between(-17, 17);
    const z = street.edge + street.width + between(0.92, 2.6);
    shrub(x, z, between(0.78, 1.43));
    if (i % 2 === 0) tree(x, z + 3.69, between(3.19, 5.31), between(1.91, 2.86), 'pine', true);
  }
}
