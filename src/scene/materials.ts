import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Points,
  PointsMaterial,
  SRGBColorSpace,
  type Scene,
} from 'three';
import { fire, random, type Point } from './plan';

function paint(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(size / 256, size / 256);
  draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function timber() {
  const rng = random(2019);
  const map = paint(256, (ctx) => {
    const wash = ctx.createLinearGradient(0, 0, 0, 256);
    wash.addColorStop(0, '#b89f93');
    wash.addColorStop(0.05, '#f0e8de');
    wash.addColorStop(0.7, '#fffefb');
    wash.addColorStop(1, '#eedfcf');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 540; i++) {
      const x = rng() * 314 - 52,
        y = rng() * 256;
      ctx.fillStyle = i % 2 ? 'rgba(84,42,12,.045)' : 'rgba(255,248,215,.19)';
      ctx.fillRect(x, y, 8 + rng() * 85, 0.55 + rng() * 2.3);
    }
  });
  return new MeshLambertMaterial({ map });
}

export function windows() {
  const map = paint(256, (ctx) => {
    // Small, softly lit interiors behind the three-dimensional frames.
    const glow = ctx.createRadialGradient(117, 171, 3, 125, 134, 170);
    glow.addColorStop(0, '#ffffed');
    glow.addColorStop(0.42, '#ffe7b0');
    glow.addColorStop(0.86, '#b77e5f');
    glow.addColorStop(1, '#72402e');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#86543280';
    ctx.fillRect(120, 0, 2, 65);
    ctx.beginPath();
    ctx.moveTo(96, 82);
    ctx.lineTo(112, 62);
    ctx.lineTo(130, 62);
    ctx.lineTo(146, 82);
    ctx.fill();
    for (const side of [-1, 1]) {
      ctx.save();
      if (side > 0) {
        ctx.translate(256, 0);
        ctx.scale(-1, 1);
      }
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#ffffd45e' : '#75492c57';
        ctx.beginPath();
        ctx.moveTo(11 * i, 0);
        ctx.quadraticCurveTo(2 * i, 103, 7 * i, 256);
        ctx.lineTo(7 * i + 8, 256);
        ctx.quadraticCurveTo(2 * i + 6, 100, 11 * i + 13, 0);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle = '#854e3e88';
    ctx.fillRect(0, 224, 256, 38);
    ctx.fillRect(162, 200, 45, 37);
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) / 2;
      ctx.beginPath();
      ctx.ellipse(184 + 24 * Math.sin(a), 199 - 22 * Math.cos(a), 8, 25, a, 0, Math.PI * 2);
      ctx.fill();
    }
    const reflection = ctx.createLinearGradient(0, 0, 110, 182);
    reflection.addColorStop(0, '#f9faf349');
    reflection.addColorStop(0.52, '#ffffff1c');
    reflection.addColorStop(0.53, '#ffffff00');
    ctx.fillStyle = reflection;
    ctx.fillRect(0, 0, 256, 256);
  });
  return new MeshBasicMaterial({ map });
}

export function lighting(scene: Scene, bulbs: Point[]) {
  const map = paint(128, (ctx) => {
    const light = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    light.addColorStop(0, '#fffdeb');
    light.addColorStop(0.07, '#fff0b7fb');
    light.addColorStop(0.19, '#ffb247a9');
    light.addColorStop(0.45, '#ff891e3c');
    light.addColorStop(1, '#ff951200');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 256, 256);
  });
  function haze(points: Point[], radius: number) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
    const material = new PointsMaterial({
      map,
      size: radius,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      // The bulbs in front of the wires share their positions.
      depthTest: true,
    });
    const lights = new Points(geometry, material);
    // Bias the sprites forward slightly to clear the glass of each bulb.
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        `
        #include <project_vertex>
        gl_Position.z -= .136 / max(-mvPosition.z, 1.);
      `,
      );
    };
    scene.add(lights);
    return material;
  }
  const garland = haze(bulbs, 2.65);
  const hearth = haze([[fire[0], 0.937, fire[2]]], 8.65);
  return (night: number) => {
    garland.opacity = 0.88 + 0.12 * night;
    garland.size = 2.62 + night * 1.65;
    hearth.opacity = 0.34 + 0.43 * night;
  };
}
