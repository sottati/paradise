import { MeshBasicMaterial } from 'three';
import { Model, pi, TAU } from './model';
import { fire, gate, local, lot, pergolaSite, sites, type Point, type Site } from './plan';
import type { Ground } from './ground';

const wood = 0x9c6035;
const oak = 0xc98c53;
const pale = 0xf8daad;
const coal = 0x36322d;
const stone = [0x938777, 0xc1afa1, 0x928578, 0xcdbea4, 0xa99e87, 0x8b8277];

function picnic(m: Model, lawn: Ground, x: number, z: number, turn: number) {
  lawn.shadow(x, z, 2.39, 1.58, turn);
  m.group([x, 0, z], turn, () => {
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        m.box([s * 0.78, 0.39, 0.29 * t], [0.13, 0.915, 0.112], wood, [-0.57 * t, 0, 0]);
        m.box([0, 0.47, 0.761 * s + t * 0.092], [2.25, 0.085, 0.168], t > 0 ? oak : 0xc18048);
      }
      m.box([0.778 * s, 0.37, 0], [0.116, 0.134, 1.886], wood);
    }
    for (let i = -2; i <= 2; i++) {
      m.box([0, 0.813, i * 0.186], [2.39, 0.096, 0.177], i % 2 ? 0xc8874c : 0xd09962);
    }
    m.rod([0, 0.86, 0], [0, 1.053, 0], 0.098, 0xbe6842, 1.4);
    for (let i = 0; i < 14; i++) {
      m.oval(
        [m.range(-0.125, 0.125), m.range(1.064, 1.231), m.range(-0.126, 0.126)],
        [0.073, 0.082, 0.071],
        m.pick([0xd08731, 0xffbd47, 0xf5f1e4, 0x79913c]),
      );
    }
  });
}

function pergola(m: Model, lawn: Ground) {
  const { x, z, turn: rotation, width, depth, height } = pergolaSite;
  const w = width / 2,
    d = depth / 2;
  lawn.shadow(x, z, 3.46, 3.73);
  picnic(m, lawn, x, z, rotation + pi / 2);
  m.group([x, 0, z], rotation, () => {
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        m.rod([w * side, 0, d * end], [w * side, 2.76, d * end], 0.127, wood);
      }
      m.box([side * w, 2.716, 0], [0.144, 0.185, 4.417], wood);
    }
    for (let i = 0; i < 17; i++) {
      m.rod(
        [-2.073, height, i * 0.269 - 2.16],
        [2.073, height, i * 0.269 - 2.16],
        0.082,
        m.pick([0x99603a, 0xc58a53, 0x88532c]),
      );
    }
    m.box([0, 0.61, -2.08], [2.83, 1.22, 0.754], 0x807160);
    m.box([0, 1.24, -2.08], [2.89, 0.1, 0.808], coal);
    m.string([-1.8, 2.7, 1.96], [1.8, 2.7, 1.96], 0.35, 7);
  });
}

function hammock(m: Model, lawn: Ground) {
  const x = 7.52,
    z = -6.82;
  lawn.shadow(x, z, 2.321, 1.193, 1.26);
  m.group([x, 0, z], 1.26, () => {
    for (const side of [-1, 1]) {
      m.rod([side * 1.82, 0, 0], [side * 2.09, 1.907, 0], 0.087, wood);
      for (let i = -4; i <= 4; i++) {
        m.rod([side * 2.021, 1.721, 0], [side * 1.431, 0.95, 0.138 * i], 0.016, pale, 1, 4);
      }
      m.rod([side * 1.431, 0.95, -0.63], [side * 1.431, 0.95, 0.63], 0.049, oak);
    }
    for (let i = -6; i <= 6; i++) {
      const tilt = 0.097 * i;
      for (let j = -3; j <= 3; j++) {
        m.box(
          [i * 0.226, 0.463 + i * i * 0.011 + Math.abs(j) * 0.027, 0.163 * j],
          [0.236 / Math.cos(tilt), 0.035, 0.171],
          j % 2 ? 0xe5a758 : 0xffedcf,
          [0, 0, tilt],
        );
      }
    }
  });
}

function campfire(m: Model, lawn: Ground) {
  const [x, , z] = fire;
  const flame = new MeshBasicMaterial({ color: 0xffed9a });
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + 0.12;
    const dx = x + 1.775 * Math.cos(a),
      dz = z + 1.68 * Math.sin(a);
    lawn.shadow(dx, dz, 0.65, 0.61);
    const h = m.range(0.41, 0.51);
    m.rod([dx, 0, dz], [dx, h, dz], 0.249, m.pick([wood, 0x754833, 0x8d5a35]), 1, 9);
    m.rod([dx, h, dz], [dx, h + 0.016, dz], 0.209, pale, 1, 9);
    m.rod([dx, h + 0.016, dz], [dx, h + 0.018, dz], 0.152, 0xd6a366, 1, 9);
  }
  m.group(fire, 0, () => {
    m.rod([0, 0.062, 0], [0, 0.315, 0], 0.83, coal, 1, 16);
    for (let i = 0; i < 28; i++) {
      const a = (i * TAU) / 14 + (i < 14 ? 0.16 : 0);
      m.oval(
        [0.831 * Math.sin(a), i < 14 ? 0.115 : 0.318, 0.831 * Math.cos(a)],
        [0.251, m.range(0.145, 0.196), 0.181],
        m.pick(stone),
        [m.range(-0.35, 0.35), a, 0.068],
        1,
      );
    }
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9;
      m.rod(
        [0.641 * Math.cos(a), 0.367, 0.641 * Math.sin(a)],
        [-0.181 * Math.cos(a), 0.606, -0.181 * Math.sin(a)],
        0.083,
        m.pick([0x75412a, 0x562f21]),
      );
      const scale = m.range(0.45, 1);
      m.rod(
        [0.278 * Math.cos(a), 0.446, 0.278 * Math.sin(a)],
        [0.137 * Math.cos(a), 0.445 + 0.83 * scale, 0.088 * Math.sin(a)],
        0.182,
        m.pick([0xff8b30, 0xffca5b, 0xffed91]),
        0.04,
        6,
        flame,
      );
    }
  });
}

function rails(m: Model) {
  const { halfWidth, front, back } = lot;
  const length = front - back;
  for (const side of [-1, 1]) {
    // Solid boards alongside the garden, open rails facing the street.
    const edge = halfWidth * side;
    for (let i = 0; i <= 13; i++) {
      m.box([edge, 0.83, back + (length * i) / 13], [0.15, 1.66, 0.15], wood);
    }
    for (let i = 0; i < 7; i++) {
      m.box([edge, 0.117 + i * 0.224, (front + back) / 2], [0.074, 0.209, length], i % 2 ? 0x705040 : 0x654333);
    }
    const end = gate.x + gate.halfWidth * side;
    const count = Math.ceil(Math.abs(edge - end) / 1.83);
    const bay = (edge - end) / count;
    m.group([end, 0, front], 0, () => {
      m.box([0, 0.66, 0], [0.23, 1.32, 0.23], wood);
      m.box([0, 1.33, 0], [0.31, 0.11, 0.31], oak);
      m.box([0, 1.48, 0], [0.17, 0.2, 0.17], 0xffe4a6, undefined, m.light);
      m.box([0, 1.61, 0], [0.29, 0.07, 0.29], coal);
      m.bulb([0, 1.48, 0]);
      for (let i = 0; i < count; i++) {
        if (i) m.box([i * bay, 0.538, 0], [0.143, 1.1, 0.153], wood);
        for (const y of [0.413, 0.884]) {
          m.box([(i + 0.5) * bay, y, 0], [Math.abs(bay), 0.127, 0.105], oak);
        }
      }
    });
  }
  for (const [x, z] of [
    [-1.41, 5.91],
    [2.16, 9.93],
    [7.98, 7.64],
    [8.11, 1.44],
    [6.02, -4.55],
    [0.28, -3.78],
    [-2.36, -6.82],
    [4.44, -6.45],
  ]) {
    m.box([x, 0.24, z], [0.113, 0.48, 0.114], 0x624329);
    m.box([x, 0.535, z], [0.141, 0.128, 0.141], 0xffeba8, undefined, m.light);
    m.box([x, 0.621, z], [0.183, 0.041, 0.183], coal);
    m.bulb([x, 0.555, z], 0.062);
  }
}

export function garden(m: Model, lawn: Ground) {
  campfire(m, lawn);
  picnic(m, lawn, -5.95, -4.21, -0.14);
  picnic(m, lawn, 0.73, -6.94, 0.19);
  pergola(m, lawn);
  hammock(m, lawn);
  rails(m);

  const post: Point = [-9.94, 3.26, 4.2];
  const corner: Point = [-9.94, 3.09, 12.4];
  for (const p of [post, corner]) m.rod([p[0], 0, p[2]], p, 0.076, wood);
  m.string(post, corner, 0.63, 12);
  m.string(post, [pergolaSite.x + 1.89, 2.73, pergolaSite.z - 1.77], 0.47, 10);
  const cornerOf = (site: Site): Point => {
    const [x, , z] = local(site, -site.width / 2, site.depth / 2);
    return [x, 2.95, z];
  };
  m.string(cornerOf(sites.rincon), cornerOf(sites['del-mar']), 0.49, 8);
}
