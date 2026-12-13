import { fire, houses, local, pergolaSite, sites, type House, type Point } from './plan';

export type Viewport = { width: number; height: number };
export type Pose = {
  yaw: number;
  pitch: number;
  distance: number;
  x: number;
  y: number;
  z: number;
  shift: number;
  night: number;
};
export type Orbit = { turn: number; lift: number; zoom: number };
export const initial = (): Orbit => ({ turn: 0, lift: 0, zoom: 1 });
export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
export const fov = 30;
export const span = 2 * Math.tan((fov * Math.PI) / 360);

/** The sky meets the dunes beyond the last row of trees. */
export function horizonLine({ pitch, distance, y }: Pose) {
  const edge = 17;
  const rise = edge * Math.sin(pitch) - y * Math.cos(pitch);
  const depth = distance + y * Math.sin(pitch) + edge * Math.cos(pitch);
  return 0.675 + rise / (depth * span);
}

export function view({ width, height }: Viewport, orbit: Orbit, night: number): Pose {
  const aspect = width / height;
  const portrait = clamp((1.16 - aspect) / 0.66, 0, 1);
  const yaw = 0.067 * (1 - portrait) + orbit.turn;
  const behind = (1 - Math.cos(yaw)) / 2;
  const side = Math.sin(yaw) ** 2;
  const rise = 0.19 * behind + 0.16 * side;
  const pitch = clamp(0.611 + portrait * 0.19 + rise + orbit.lift, 0.39 + rise, 1.19);
  // Look slightly toward the foreground to include the street. As the view
  // turns, ease back toward the middle of the lot to keep the cabins in view.
  const distance = Math.max(49.9, (22.8 + side * 8) / (span * aspect)) / orbit.zoom;
  return {
    yaw,
    pitch,
    distance,
    x: 0,
    y: 4.45 - behind * 0.45 + 0.32 * portrait,
    z: (3.09 - 2.27 * portrait) * Math.cos(yaw),
    shift: 0,
    night,
  };
}

export function closeUp(screen: Viewport, id: House | 'complejo', night: number, panelWidth: number): Pose {
  const garden = id === 'complejo';
  const site = garden ? sites['casa-paradise'] : sites[id];
  const width = screen.width - panelWidth;
  const room = garden ? 11.5 : site.width + 5.1;
  const distance = Math.max(16.5, (room * screen.height) / (span * width));
  return {
    yaw: garden ? 1.24 : id === 'rincon' ? 0.97 : -0.1,
    pitch: garden ? 0.57 : id === 'casa-paradise' ? 0.32 : 0.39,
    distance,
    x: garden ? (fire[0] + pergolaSite.x) / 2 : site.x,
    y: garden ? 1.19 : site.height * 0.54,
    z: garden ? (fire[2] + pergolaSite.z) / 2 : site.z,
    shift: panelWidth / 2,
    night,
  };
}

/** Screen-space projection also works before WebGL has loaded. +X points to
 * the right, +Z toward the entrance, and vertical FOV stays constant. */
export function projection(pose: Pose, screen: Viewport) {
  const sin = Math.sin(pose.yaw),
    cos = Math.cos(pose.yaw);
  const down = Math.sin(pose.pitch),
    up = Math.cos(pose.pitch);
  return ([x, y, z]: Point) => {
    const dx = x - pose.x,
      dy = y - pose.y,
      dz = z - pose.z;
    const toward = dx * sin + dz * cos;
    const depth = pose.distance - dy * down - toward * up;
    const scale = screen.height / (depth * span);
    return {
      x: screen.width / 2 - pose.shift + (dx * cos - dz * sin) * scale,
      y: screen.height / 2 - (dy * up - toward * down) * scale,
      scale,
      depth,
    };
  };
}

export type Project = ReturnType<typeof projection>;

// A convex outline for each building, including the ridge of its roof. Avoid
// testing every leaf, plank and window for pointer movement.
type Pos = { x: number; y: number };
const cross = (a: Pos, b: Pos, p: Pos) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);

function outline(points: Pos[]) {
  const half = (points: Pos[]) => {
    const result: Pos[] = [];
    for (const p of points) {
      while (result.length > 1 && cross(result[result.length - 2], result[result.length - 1], p) <= 0) result.pop();
      result.push(p);
    }
    result.pop();
    return result;
  };
  points.sort((a, b) => a.x - b.x || a.y - b.y);
  const shape = [...half(points), ...half(points.reverse())];
  return (p: Pos) => shape.every((a, i) => cross(a, shape[(i + 1) % shape.length], p) >= 0);
}

export function targets(project: Project) {
  const buildings = [...houses, 'complejo'] as const;
  const areas = buildings
    .map((id) => {
      const site = id === 'complejo' ? pergolaSite : sites[id];
      const points: Pos[] = [];
      const w = site.width / 2,
        d = site.depth / 2;
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          const floor = local(site, w * a, d * b);
          const top = local(site, (w + 0.36) * a, (d + 0.36) * b);
          top[1] = id === 'complejo' ? site.height : site.height - 1.05;
          points.push(project(floor), project(top));
        }
        if (id === 'complejo') continue;
        const ridge = id === 'casa-paradise' ? local(site, (w + 0.4) * a, 0) : local(site, 0, (d + 0.4) * a);
        ridge[1] = site.height;
        points.push(project(ridge));
      }
      return { id, depth: project([site.x, 1, site.z]).depth, contains: outline(points) };
    })
    .sort((a, b) => a.depth - b.depth);
  const pit = project([fire[0], 0.47, fire[2]]);
  return (x: number, y: number) => {
    const building = areas.find((a) => a.contains({ x, y }));
    if (building) return building.id;
    if (Math.hypot(x - pit.x, y - pit.y) < pit.scale * 1.91) return 'complejo';
  };
}
