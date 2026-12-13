import {
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  PlaneGeometry,
  Points,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PointLight,
  Scene,
  WebGLRenderer,
} from 'three';
import { doorX, fire, houses, local, sites, type Point } from './plan';
import { Model } from './model';
import { planting } from './planting';
import { cabins } from './cabins';
import { ground } from './ground';
import { garden } from './garden';
import { lens } from './lens';
import { lighting } from './materials';
import { fov, type Pose, type Viewport } from './camera';

// Hand control back to the browser between the expensive parts of the build
// so links and gallery controls on the initial poster stay responsive.
const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export async function createWorld(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  // Geometry and sun direction are fixed. Re-use a single shadow map for
  // every angle, including the transition from afternoon to evening.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.5, 260);
  const finish = lens(renderer, camera);
  const root = new Group();
  scene.add(root);
  const fog = new Fog(0xffedc6, 38, 60);
  scene.fog = fog;

  const hemi = new HemisphereLight(0xfff9ec, 0xffddbb, 1.62);
  const sun = new DirectionalLight(0xffe3ab, 3.1);
  sun.castShadow = true;
  sun.position.set(-22, 19, 9);
  Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 20, bottom: -20, near: 0.5, far: 69 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00023;
  sun.shadow.normalBias = 0.018;
  scene.add(hemi, sun);

  const model = new Model(root);
  async function buildGarden() {
    await yieldToBrowser();
    const lawn = ground(root);
    cabins(model);
    garden(model, lawn);
    await yieldToBrowser();
    planting(model, lawn);
    model.flush();
    await yieldToBrowser();
    lawn.finish();
    await yieldToBrowser();
  }
  try {
    await Promise.all([finish.ready, buildGarden()]);
  } catch (error) {
    dispose();
    throw error;
  }
  const lights = lighting(scene, model.bulbs);
  const entries = houses.map((id) => {
    const site = sites[id];
    const point = local(site, doorX[id], site.depth / 2 + 0.83);
    point[1] = 1.7;
    return point;
  });
  const hearth: Point = [fire[0], 1.25, fire[2]];
  const lanterns = [...entries, hearth].map(([x, y, z]) => {
    const lamp = new PointLight(0xff9e4b, 1, 5.5, 1.55);
    lamp.position.set(x, y, z);
    scene.add(lamp);
    return lamp;
  });

  const driver = context.getParameter(context.RENDERER);
  const info = driver === 'WebKit WebGL' && context.getExtension('WEBGL_debug_renderer_info');
  const software = /swiftshader|llvmpipe|software/i.test(
    info ? context.getParameter(info.UNMASKED_RENDERER_WEBGL) : driver,
  );
  const weak = Boolean(software || navigator.hardwareConcurrency <= 4);
  const tint = new Color();
  const leafLayers = root.children.filter((item) => item instanceof Mesh && item.geometry instanceof PlaneGeometry);
  let previous: Pose | undefined;
  let simplified = false;

  function render(pose: Pose, { width, height }: Viewport, moving = false) {
    const { yaw, pitch, distance, x, y, z, night, shift } = pose;
    const budget = moving ? (weak ? 196_000 : 1_550_000) : 2_900_000;
    const ratio = Math.min(2, window.devicePixelRatio, Math.sqrt(budget / (width * height)));
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio);
    const resize = !previous || canvas.width !== w || canvas.height !== h;
    const omitLeaves = moving && software;
    if (
      !resize &&
      simplified === omitLeaves &&
      (Object.keys(pose) as (keyof Pose)[]).every((k) => previous![k] === pose[k])
    )
      return;
    previous = { ...pose };
    simplified = omitLeaves;
    if (resize) {
      renderer.setSize(w, h, false);
      finish.resize(w, h);
    }
    camera.setViewOffset(width, height, shift, 0, width, height);
    const offset = Math.cos(pitch) * distance;
    camera.position.set(x + Math.sin(yaw) * offset, y + Math.sin(pitch) * distance, z + Math.cos(yaw) * offset);
    camera.lookAt(x, y, z);
    fog.near = distance + 8;
    fog.far = distance + 44;
    fog.color.setHex(0xe2d6b0).lerp(tint.setHex(0x66628b), night);
    hemi.color.setHex(0xbddafa).lerp(tint.setHex(0x97a7df), night);
    hemi.groundColor.setHex(0xffd4b2).lerp(tint.setHex(0xa9786a), night);
    hemi.intensity = 1.6 - night * 0.71;
    sun.color.setHex(0xffe3af).lerp(tint.setHex(0xffab83), night);
    sun.intensity = 3.72 - night * 3.37;
    model.glass.color.setHex(0xfff8ef).lerp(tint.setHex(0xffbd73), night);
    lights(night);
    model.night.value = night;
    lanterns.forEach((lamp, i) => (lamp.intensity = (i === entries.length ? 4 : 2) + night * 15));
    // On a software renderer omit just the fine overlapping leaves during
    // direct manipulation. Solid three-dimensional crowns remain in place.
    for (const layer of leafLayers) layer.visible = !simplified;
    finish.draw(scene, pose);
  }

  function dispose() {
    scene.traverse((obj) => {
      if (!(obj instanceof Mesh || obj instanceof Points)) return;
      if (obj instanceof InstancedMesh) obj.dispose();
      obj.geometry.dispose();
      obj.material.map?.dispose();
      obj.material.dispose();
    });
    sun.shadow.dispose();
    finish.dispose();
    renderer.dispose();
  }
  return { render, loadDusk: finish.loadDusk, weak, dispose };
}
