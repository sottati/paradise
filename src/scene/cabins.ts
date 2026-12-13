import { doorX, houses, sites, type House, type Point } from './plan';
import { Model, pi, TAU } from './model';

const cedar = [0xae5933, 0xbb6338, 0xb55a32, 0xc67543, 0xc16a3c, 0xbb6438];
const dark = [0x354246, 0x39484b, 0x3a4444, 0x3b4548, 0x374141];
const timber = 0x744329;
const cream = 0xffebc9;
const slate = 0x3a464a;

function roof(m: Model, span: number, length: number, eaves: number, peak: number, tint: number) {
  const slope = Math.atan2(peak - eaves, span / 2);
  const half = span / 2 + 0.36;
  const run = half / Math.cos(slope);
  const height = peak - Math.tan(slope) * half;
  const depth = length + 0.82;
  for (const side of [-1, 1]) {
    const tilt: Point = [0, 0, -side * slope];
    const x = side * half * 0.5;
    const y = (height + peak) * 0.5;
    m.box([x, y, 0], [run, 0.16, depth], tint, tilt);
    // Rolled seams and lighter wood below the projecting roof.
    for (let i = 0; i <= depth - 0.08; i += 0.265) {
      m.box([x, y + 0.115, i - depth / 2 + 0.035], [run, 0.058, 0.043], tint, tilt);
    }
    m.box([side * half, height - 0.045, 0], [0.115, 0.24, depth + 0.03], 0x293538);
    m.box([side * (half - 0.09), height - 0.18, 0], [0.12, 0.13, depth], 0x935633);
    for (const end of [-1, 1]) {
      m.box([x, y - 0.09, end * (depth / 2 + 0.005)], [run + 0.09, 0.21, 0.14], 0xb37a50, tilt);
      m.box([x, y + 0.04, end * (depth / 2 + 0.036)], [run + 0.12, 0.11, 0.145], slate, tilt);
    }
    for (let i = -length / 2 + 0.14; i < length / 2; i += 0.65) {
      m.box([side * (half - 0.2), height - 0.11, i], [0.42, 0.135, 0.1], timber, tilt);
    }
  }
  m.box([0, peak + 0.089, 0], [0.18, 0.14, depth + 0.16], tint);
}

// Local +Z is always the outside of a wall.
function siding(m: Model, width: number, eaves: number, peak: number, upper: boolean) {
  m.box([0, eaves / 2, -0.07], [width, eaves, 0.12], 0x5c3627);
  m.box([0, 0.17, 0], [width, 0.34, 0.1], 0x313534);
  const end = upper ? 2.71 : eaves;
  const count = Math.ceil((end - 0.3) / 0.215);
  const step = (end - 0.3) / count;
  for (let i = 0; i < count; i++) {
    m.box([0, 0.3 + (i + 0.5) * step, 0], [width, step + 0.003, 0.07], m.pick(cedar), [-0.075, 0, 0], m.wood);
  }
  if (upper || peak > eaves) {
    const n = Math.ceil(width / 0.177);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n - 0.5;
      const high = eaves + (1 - 2 * Math.abs(x)) * (peak - eaves);
      m.box(
        [width * x, (high + end) / 2, 0],
        [width / n - 0.002, high - end + 0.04, 0.065],
        m.pick(upper ? dark : cedar),
      );
    }
  }
  if (upper) m.box([0, end, 0.05], [width, 0.105, 0.1], 0x643720);
  for (const side of [-1, 1]) {
    m.box([side * (width / 2 - 0.034), (0.3 + end) / 2, 0.048], [0.13, end - 0.3, 0.095], 0x8f4b2d);
  }
}

function windowPane(m: Model, x: number, y: number, w: number, h: number, trim = cream) {
  m.group([x, y, 0.071], 0, () => {
    m.box([0, 0, 0], [w + 0.23, h + 0.22, 0.12], timber);
    m.box([0, 0, 0.077], [w + 0.1, h + 0.11, 0.06], trim);
    m.box([0, 0, 0.12], [w, h, 0.038], 0x403329);
    m.box([0, 0, 0.145], [w - 0.07, h - 0.07, 0.02], 0xfff6de, undefined, m.glass);
    const cols = w > 1.7 ? 3 : 2;
    for (let i = 1; i < cols; i++) {
      m.box([(i / cols - 0.5) * w, 0, 0.182], [0.052, h, 0.038], trim);
    }
    m.box([0, h * 0.125, 0.182], [w, 0.046, 0.046], trim);
    m.box([0, -h * 0.5 - 0.045, 0.094], [w + 0.24, 0.09, 0.29], trim);
  });
}

function door(m: Model, x: number, paint: number) {
  m.group([x, 0.32, 0.07], 0, () => {
    m.box([0, 1.04, 0], [1.19, 2.1, 0.15], 0x593525);
    m.box([0, 1.02, 0.08], [0.98, 2.01, 0.08], paint);
    m.box([0, 1.37, 0.132], [0.77, 1.028, 0.05], 0xffefd6, undefined, m.glass);
    for (const y of [1.37, 0.78, 0.165]) m.box([0, y, 0.179], [0.81, 0.062, 0.035], paint);
    m.box([0, 1.37, 0.171], [0.053, 1.04, 0.05], paint);
    m.oval([0.368, 0.92, 0.22], [0.062, 0.061, 0.06], 0xe0ac61, undefined, 1);
    m.rod([0, 2.32, 0.06], [0, 2.32, 0.38], 0.032, slate);
    m.rod([0, 2.235, 0.346], [0, 2.36, 0.346], 0.182, slate, 0.45);
    m.bulb([0, 2.19, 0.346], 0.085);
  });
}

function steps(m: Model, x: number, z: number, width: number) {
  m.box([x, 0.081, z + 0.475], [width + 0.23, 0.162, 0.38], timber);
  m.box([x, 0.15, z + 0.475], [width + 0.26, 0.05, 0.4], 0xce8852);
  m.box([x, 0.159, z + 0.15], [width, 0.318, 0.32], timber);
  m.box([x, 0.297, z + 0.156], [width + 0.03, 0.057, 0.34], 0xd28b5b);
}

function plant(m: Model, x: number, y: number, z: number) {
  m.rod([x, y, z], [x, y + 0.39, z], 0.134, 0xb4542f, 1.4, 10);
  m.rod([x, y + 0.31, z], [x, y + 0.39, z], 0.206, 0xe1824b, 1, 10);
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10;
    m.oval(
      [x + Math.sin(a) * 0.1, y + 0.57, z + Math.cos(a) * 0.1],
      [0.1, m.range(0.2, 0.38), 0.06],
      m.pick([0x6b8735, 0x627e4a, 0x426443]),
      [m.range(0.2, 1), a, 0],
    );
  }
}

function chimney(m: Model, x: number, y: number, z: number) {
  m.rod([x, y - 0.95, z], [x, y + 0.32, z], 0.138, 0x374144, 1, 10);
  m.rod([x, y + 0.29, z], [x, y + 0.46, z], 0.186, 0x232928);
  m.rod([x, y + 0.428, z], [x, y + 0.536, z], 0.249, slate, 0.45);
}

function veranda(m: Model, w: number, length: number, eaves: number) {
  const z = length / 2,
    deck = 1.68;
  // The house has a recessed porch on the left and two windows to the right.
  const left = -w * 0.216,
    span = w * 0.568;
  const entry = doorX['casa-paradise'];
  m.group([left, 0, z - deck], 0, () => {
    siding(m, span, eaves + 0.48, eaves + 0.48, false);
    windowPane(m, -1.33, 1.51, 3.21, 1.29);
    door(m, entry - left, 0x914329);
  });
  m.group([span - w / 2, 0, z - deck / 2], -pi / 2, () => siding(m, deck, eaves + 0.1, eaves + 0.1, false));
  m.group([span / 2, 0, z], 0, () => {
    siding(m, w - span, eaves, eaves, false);
    windowPane(m, -1.39, 1.56, 2.22, 1.28);
    windowPane(m, 1.42, 1.56, 1.96, 1.28);
  });
  m.box([left, 0.13, z - deck / 2], [span, 0.26, deck], timber);
  for (let i = 0; i < 10; i++) {
    m.box([left, 0.294, z - deck + (i + 0.5) * 0.18], [span, 0.07, 0.174], m.pick(cedar));
  }
  const beam = z + 0.045;
  m.box([left, eaves - 0.167, beam], [span + 0.1, 0.21, 0.165], 0xa46a39);
  for (const x of [-w / 2 + 0.06, left, left + span / 2 - 0.058]) {
    m.box([x, eaves / 2, beam], [0.122, eaves, 0.127], 0xb27847);
    m.rod([x, eaves - 0.67, beam], [x + (x > 0 ? -0.45 : 0.45), eaves - 0.168, beam], 0.072, timber, 1, 4);
  }
  m.string([-w / 2 + 0.06, eaves - 0.34, beam + 0.13], [left + span / 2 - 0.062, eaves - 0.34, beam + 0.13], 0.32, 12);
  steps(m, entry, z + 0.074, 2.12);
  plant(m, entry + 1.55, 0.32, z - 0.41);
  plant(m, -w / 2 + 0.36, 0.32, z - 0.4);
  // Cushioned bench and low table.
  m.box([left - 1.37, 0.518, z - 1.087], [1.87, 0.39, 0.6], timber);
  m.box([left - 1.37, 0.784, z - 1.08], [1.77, 0.15, 0.55], cream);
  m.box([left - 1.37, 0.973, z - 1.315], [1.83, 0.475, 0.14], cream, [-0.25, 0, 0]);
  for (const sign of [-1, 1]) {
    m.oval([left - 1.37 + sign * 0.62, 0.973, z - 1.143], [0.229, 0.207, 0.124], 0xca8743, [0, 0.16, -0.3], 1);
  }
  m.rod([left - 1.37, 0.33, z - 0.41], [left - 1.37, 0.616, z - 0.41], 0.063, timber);
  m.rod([left - 1.37, 0.6, z - 0.41], [left - 1.37, 0.668, z - 0.41], 0.355, 0xd69852, 1, 12);
}

function cabin(m: Model, id: House) {
  const { width: w, depth: d, height: h } = sites[id];
  const home = id === 'casa-paradise',
    small = id === 'rincon';
  const eaves = h - (small ? 1.13 : home ? 1.05 : 1.28);
  const half = w / 2;
  const z = d / 2;

  if (home) veranda(m, w, d, eaves);
  else {
    const x = doorX[id];
    m.group([0, 0, z], 0, () => {
      siding(m, w, eaves, h, true);
      door(m, x, small ? 0x568682 : cream);
      windowPane(m, small ? 1.31 : -1.211, 1.545, small ? 1.88 : 1.965, 1.135);
      if (!small) windowPane(m, 2.055, 1.531, 0.88, 1.148);
      if (small) windowPane(m, 0, 3.485, 1.86, 0.975);
      else for (const sx of [-1.222, 1.222]) windowPane(m, sx, 3.645, 1.257, 1.145);
      steps(m, x, 0.133, 1.474);
      plant(m, x - 0.934, 0, 0.411);
      plant(m, x + 0.966, 0, 0.411);
      if (small) {
        m.box([x, 2.732, 0.373], [1.85, 0.102, 0.928], slate, [0.165, 0, 0]);
        for (const side of [-0.716, 0.716]) {
          m.rod([x + side, 2.166, 0.052], [x + side, 2.632, 0.701], 0.06, timber, 1, 5);
        }
      }
    });
  }

  m.group([0, 0, -z], pi, () => {
    siding(m, w, eaves, home ? eaves : h, !home);
    for (const side of [-1, 1]) windowPane(m, side * w * 0.235, 1.73, 1.137, 0.851);
    if (!home) windowPane(m, 0, 3.493, 1.382, 0.88);
  });
  for (const side of [-1, 1]) {
    m.group([side * half, 0, 0], (side * pi) / 2, () => {
      if (home && side < 0) {
        m.group([-0.84, 0, 0], 0, () => siding(m, d - 1.68, eaves, eaves, false));
        // Infill under the gable, above the open corner of the porch.
        const n = 24;
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) / n - 0.5;
          const rise = (1 - Math.abs(2 * x)) * (h - eaves);
          m.box([d * x, eaves + rise / 2 - 0.045, 0], [d / n + 0.002, rise + 0.13, 0.075], m.pick(cedar));
        }
      } else siding(m, d, eaves, home ? h : eaves, !home);
      if (small && side < 0) windowPane(m, 0, 1.55, 1.46, 0.72);
      else windowPane(m, home ? -0.652 : -0.875, 1.55, 1.356, 1.142);
      if (!home) windowPane(m, 0.617, small ? 3.345 : 3.615, 1.371, 0.808);
      if (home && side > 0) windowPane(m, 1.18, 1.628, 1.157, 1.114);
    });
  }

  if (home) {
    m.group([0, 0, 0], pi / 2, () => roof(m, d, w, eaves, h, 0x525b5e));
    chimney(m, -2.4, h + 0.274, -0.41);
  } else {
    roof(m, w, d, eaves, h, small ? 0x465053 : 0x495357);
    chimney(m, -w * 0.271, h + 0.117, -1.01);
  }
}

export function cabins(m: Model) {
  for (const id of houses) {
    const { x, z, turn } = sites[id];
    m.group([x, 0, z], turn, () => cabin(m, id));
  }
}
