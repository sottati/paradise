import { initial, projection, view, type Project, type Viewport } from './camera';
import posters from './posters.json';

// The poster and the WebGL scene share their camera model. Account for the
// centre crop of object-fit: cover when picking a house on the still image.
export function posterProjection(screen: Viewport): Project {
  const poster = posters.find((p) => !p.maxAspect || screen.width / screen.height <= p.maxAspect)!;
  const project = projection(view(poster, initial(), 0), poster);
  const scale = Math.max(screen.width / poster.width, screen.height / poster.height);
  return (point) => {
    const p = project(point);
    return {
      x: (p.x - poster.width / 2) * scale + screen.width / 2,
      y: (p.y - poster.height / 2) * scale + screen.height / 2,
      scale: p.scale * scale,
      depth: p.depth,
    };
  };
}

export function setPoster(night: boolean) {
  document.querySelectorAll<HTMLSourceElement>('.backdrop source').forEach((source, i) => {
    source.srcset = `/scene/${posters[i].name}${night ? '-night' : ''}.webp`;
  });
}
