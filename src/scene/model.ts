import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
  type Material,
} from 'three';
import { random, type Point } from './plan';
import { timber, windows } from './materials';

type Batch = { geometry: BufferGeometry; material: Material; matrices: number[]; colors: number[] };

const UP = new Vector3(0, 1, 0);
const origin = new Vector3();
const axis = new Vector3();
const rotation = new Quaternion();
const angles = new Euler();
const size = new Vector3();
const transform = new Matrix4();
const color = new Color();
const clean: Point = [0, 0, 0];

export const pi = Math.PI;
export const TAU = 2 * pi;

/** Build the miniature in local coordinates. A whole grove, including all
 * its individual branches, can be submitted in just a few draw calls. */
export class Model {
  private frame = new Matrix4();
  private batches = new Map<string, Batch>();
  private shapes = new Map<string, BufferGeometry>();
  private paint = new MeshLambertMaterial();
  readonly light = new MeshBasicMaterial({ color: 0xffe6ae });
  readonly glass = windows();
  readonly wood = timber();
  readonly rng = random(2209);
  readonly night = { value: 0 };
  readonly bulbs: Point[] = [];

  constructor(private root: Group) {}

  range(min: number, max: number) {
    return min + (max - min) * this.rng();
  }

  pick<T>(values: readonly T[]) {
    return values[Math.floor(this.rng() * values.length)];
  }

  group([x, y, z]: Point, yaw: number, build: () => void) {
    const old = this.frame;
    this.frame = new Matrix4().makeRotationY(yaw).setPosition(x, y, z).premultiply(old);
    build();
    this.frame = old;
  }

  private add(name: string, create: () => BufferGeometry, tint: number, material: Material = this.paint) {
    const key = name + material.uuid;
    let batch = this.batches.get(key);
    if (!batch) {
      let geometry = this.shapes.get(name);
      if (!geometry) {
        geometry = create();
        this.shapes.set(name, geometry);
      }
      batch = { geometry, material, matrices: [], colors: [] };
      this.batches.set(key, batch);
    }
    transform.compose(origin, rotation, size).premultiply(this.frame);
    transform.toArray(batch.matrices, batch.matrices.length);
    color.setHex(tint).toArray(batch.colors, batch.colors.length);
  }

  box(at: Point, dims: Point, tint: number, turn: Point = clean, material?: Material) {
    origin.fromArray(at);
    size.fromArray(dims);
    rotation.setFromEuler(angles.set(...turn, 'YXZ'));
    this.add('block', () => new BoxGeometry(), tint, material);
  }

  oval(at: Point, radii: Point, tint: number, turn: Point = clean, detail = 0, material?: Material) {
    origin.fromArray(at);
    size.fromArray(radii);
    rotation.setFromEuler(angles.set(...turn, 'YXZ'));
    this.add('oval' + detail, () => new IcosahedronGeometry(1, detail), tint, material);
  }

  spray(at: Point, w: number, h: number, turn: Point, tint: number, material: Material) {
    origin.fromArray(at);
    size.set(w, h, 1);
    rotation.setFromEuler(angles.set(...turn, 'YXZ'));
    this.add('spray', () => new PlaneGeometry(), tint, material);
  }

  rod(from: Point, to: Point, radius: number, tint: number, taper = 1, sides = 8, material?: Material) {
    origin.fromArray(from);
    axis.fromArray(to).sub(origin);
    origin.addScaledVector(axis, 0.5);
    size.set(radius, axis.length(), radius);
    rotation.setFromUnitVectors(UP, axis.normalize());
    this.add('rod' + taper + '/' + sides, () => new CylinderGeometry(taper, 1, 1, sides), tint, material);
  }

  bulb(at: Point, r = 0.065) {
    this.oval(at, [r, r * 1.2, r], 0xffffef, clean, 1, this.light);
    this.bulbs.push(new Vector3(...at).applyMatrix4(this.frame).toArray());
  }

  /** Cables hang between two supports in a shallow catenary. */
  string(a: Point, b: Point, sag: number, lamps: number) {
    let previous = a;
    for (let i = 1; i <= lamps; i++) {
      const f = i / lamps;
      const x = a[0] + (b[0] - a[0]) * f;
      const y = a[1] + (b[1] - a[1]) * f - 4 * sag * f * (1 - f);
      const z = a[2] + (b[2] - a[2]) * f;
      const p: Point = [x, y, z];
      this.rod(previous, p, 0.012, 0x47382a, 1, 5);
      if (i !== lamps) {
        this.rod(p, [x, y - 0.094, z], 0.03, 0x382e29, 1, 5);
        this.bulb([x, y - 0.125, z]);
      }
      previous = p;
    }
  }

  flush() {
    for (const { matrices, colors, geometry, material } of this.batches.values()) {
      const count = matrices.length / 16;
      const mesh = new InstancedMesh(geometry, material, count);
      mesh.instanceMatrix.array.set(matrices);
      mesh.setColorAt(0, color);
      mesh.instanceColor!.array.set(colors);
      mesh.castShadow = material === this.paint || material === this.wood;
      mesh.receiveShadow = material instanceof MeshLambertMaterial;
      this.root.add(mesh);
    }
    this.batches.clear();
  }
}
