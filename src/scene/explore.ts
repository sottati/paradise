import { navigation } from '../lib/explore/navigation';
import { posterProjection, setPoster } from './backdrop';
import { clamp, closeUp, horizonLine, initial, projection, targets, view, type Pose } from './camera';
import { fire, houses, type House } from './plan';
import { input } from './input';
import { markers } from './markers';
import { sound } from './sound';
import type { createWorld } from './world';

type World = Awaited<ReturnType<typeof createWorld>>;

function mix(start: Pose, end: Pose, t: number) {
  const pose = { ...end };
  for (const key of Object.keys(end) as (keyof Pose)[]) {
    pose[key] = start[key] + (end[key] - start[key]) * t;
  }
  return pose;
}

export function explore() {
  const canvas = document.querySelector<HTMLCanvasElement>('#world')!;
  const surface = document.querySelector<HTMLElement>('#orbit')!;
  const details = document.querySelector<HTMLDialogElement>('#details')!;
  const hearth = document.querySelector<HTMLElement>('.hearth')!;
  const horizon = document.querySelector<HTMLElement>('.horizon')!;
  const pins = markers();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sky = document.querySelectorAll<HTMLButtonElement>('[data-sky]');
  let screen = { width: surface.clientWidth, height: surface.clientHeight };
  let world: World | undefined;
  let orbit = initial();
  let panel: string | undefined;
  let night = 0;
  let frame = 0;
  let settle = 0;
  let dragging = false;
  let generation = 0;
  let pose = view(screen, orbit, night);
  let hit = targets(posterProjection(screen));

  function goal() {
    if (
      world &&
      panel &&
      screen.width > 820 &&
      screen.height > 495 &&
      (panel === 'complejo' || houses.includes(panel as House))
    ) {
      const target = closeUp(screen, panel as House | 'complejo', night, details.offsetWidth + 38);
      // A selection after multiple turns travels the shorter way around.
      target.yaw += Math.round((pose.yaw - target.yaw) / (2 * Math.PI)) * 2 * Math.PI;
      return target;
    }
    return view(screen, orbit, night);
  }

  function render(p: Pose, moving = false) {
    pose = p;
    world?.render(p, screen, moving);
    const project = world ? projection(p, screen) : posterProjection(screen);
    pins.place(project, screen);
    hit = targets(project);
    // Only the sparks and distant gulls move at rest. Attach those layers
    // to the scene without scheduling any extra WebGL frames.
    const pit = project([fire[0], 0.94, fire[2]]);
    hearth.hidden = hit(pit.x, pit.y) !== 'complejo';
    hearth.style.transform = `translate3d(${pit.x}px,${pit.y}px,0) scale(${pit.scale / 42})`;
    const line = screen.height * (1 - horizonLine(p));
    horizon.hidden = line < 84 || Math.cos(p.yaw) < 0.6;
    horizon.style.transform = `translateY(${line}px)`;
  }

  function move(duration = 0, drag = false) {
    cancelAnimationFrame(frame);
    clearTimeout(settle);
    const end = goal();
    const start = { ...pose };
    const turns = Math.round((end.yaw - start.yaw) / (Math.PI * 2));
    start.yaw += turns * Math.PI * 2;
    if (
      !world ||
      world.weak ||
      reduced.matches ||
      Object.keys(start).every((key) => start[key as keyof Pose] === end[key as keyof Pose])
    )
      duration = 0;
    // Keep the hit regions in sync when Back dismisses a close-up. Waiting
    // for the next frame would briefly leave the previous roof targets active.
    if (!duration && !drag) {
      render(end);
      return;
    }
    const began = performance.now();
    const step = (now: number) => {
      const t = duration ? clamp((now - began) / duration, 0, 1) : 1;
      if (t < 1) {
        const eased = t < 0.5 ? 4 * t * t * t : 1 - 4 * (1 - t) ** 3;
        render(mix(start, end, eased), true);
        frame = requestAnimationFrame(step);
      } else {
        render(end, drag);
        if (drag && !dragging) settle = window.setTimeout(() => render(end), 165);
      }
    };
    frame = requestAnimationFrame(step);
  }

  function hover(x?: number, y?: number) {
    const id = x === undefined || y === undefined ? undefined : hit(x, y);
    surface.toggleAttribute('data-over', Boolean(id));
    pins.hover(id);
  }

  const reset = input(surface, {
    change(next, instant, held) {
      const release = dragging && !held;
      dragging = held;
      orbit = next;
      move(instant || release ? 0 : 360, instant);
    },
    hover,
    pick(x, y) {
      const id = hit(x, y);
      if (id) open(id);
    },
  });
  const open = navigation((id) => {
    panel = id;
    hover();
    move(540);
  }, reset);
  for (const button of sky) {
    button.addEventListener('click', async () => {
      const state = Number(button.dataset.sky === 'night');
      if (button.getAttribute('aria-pressed') === 'true') return;
      for (const item of sky) item.setAttribute('aria-pressed', String(item === button));
      if (state && world) {
        button.setAttribute('aria-busy', 'true');
        await world.loadDusk();
        button.removeAttribute('aria-busy');
        if (button.getAttribute('aria-pressed') !== 'true') return;
      }
      night = state;
      document.body.classList.toggle('night', Boolean(night));
      if (!world) setPoster(Boolean(night));
      move(780);
    });
  }
  sound();
  document.body.classList.add('interactive');

  function resize() {
    screen = { width: surface.clientWidth, height: surface.clientHeight };
    pins.measure();
    move();
  }
  window.addEventListener('resize', resize);
  document.fonts.ready.then(resize);
  render(pose);

  function fallback() {
    generation++;
    reset();
    world?.dispose();
    world = undefined;
    document.body.classList.remove('ready');
    document.body.classList.add('still');
    surface.removeAttribute('tabindex');
    surface.setAttribute('aria-hidden', 'true');
    setPoster(Boolean(night));
    orbit = initial();
    move();
  }
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    fallback();
  });
  canvas.addEventListener('webglcontextrestored', init);

  async function init() {
    const attempt = ++generation;
    let garden: World | undefined;
    try {
      const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
      if (!context) return fallback();
      const { createWorld } = await import('./world');
      if (attempt !== generation) return;
      garden = await createWorld(canvas, context);
      if (night) await garden.loadDusk();
      if (attempt !== generation || context.isContextLost()) return garden.dispose();
      world = garden;
      cancelAnimationFrame(frame);
      render(goal());
      surface.tabIndex = 0;
      surface.removeAttribute('aria-hidden');
      document.body.classList.remove('still');
      document.body.classList.add('ready');
    } catch (e) {
      if (garden && world !== garden) garden.dispose();
      if (attempt !== generation) return;
      console.warn('No se pudo iniciar el recorrido 3D.', e);
      fallback();
    }
  }
  void init();
}
