import { clamp, initial, type Orbit } from './camera';

type Interaction = {
  change: (orbit: Orbit, snap: boolean, dragging: boolean) => void;
  hover: (x?: number, y?: number) => void;
  pick: (x: number, y: number) => void;
};
type Touch = { x: number; y: number };

export function input(surface: HTMLElement, { change, hover, pick }: Interaction) {
  const pointers = new Map<number, Touch>();
  const plus = document.querySelector<HTMLButtonElement>('[data-move=in]')!;
  const minus = document.querySelector<HTMLButtonElement>('[data-move=out]')!;
  const reset = document.querySelector<HTMLButtonElement>('[data-move=reset]')!;
  let state = initial();
  let moved = false;
  let initialPinch = 0;
  let start: Touch = { x: 0, y: 0 };

  function apply(next: Orbit, snap = false) {
    if (!document.body.classList.contains('ready')) return;
    state = {
      turn: next.turn,
      lift: clamp(next.lift, -0.12, 0.43),
      zoom: clamp(next.zoom, 0.84, 1.78),
    };
    minus.disabled = state.zoom <= 0.84;
    plus.disabled = state.zoom >= 1.78;
    document.body.classList.toggle('moved', !!(state.turn || state.lift || state.zoom !== 1));
    hover();
    change(state, snap, pointers.size > 0);
  }

  function distance() {
    const [a, b] = pointers.values();
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  }

  surface.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || pointers.size >= 2) return;
    surface.setPointerCapture(e.pointerId);
    const touch = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, touch);
    if (pointers.size === 1) {
      start = touch;
      moved = false;
    } else {
      moved = true;
      initialPinch = distance() / state.zoom;
    }
  });

  surface.addEventListener('pointermove', (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) {
      if (!pointers.size && e.pointerType === 'mouse') hover(e.clientX, e.clientY);
      return;
    }
    const next = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, next);
    if (pointers.size > 1) {
      apply({ ...state, zoom: distance() / initialPinch }, true);
      return;
    }
    if (!moved && Math.hypot(next.x - start.x, next.y - start.y) < 5) return;
    moved = true;
    apply(
      {
        ...state,
        turn: state.turn - ((next.x - prev.x) * Math.PI) / Math.max(420, surface.clientWidth * 0.81),
        lift: state.lift + (next.y - prev.y) / surface.clientHeight,
      },
      true,
    );
  });
  surface.addEventListener('pointerup', (e) => {
    if (!pointers.delete(e.pointerId)) return;
    if (!moved) pick(e.clientX, e.clientY);
    else if (!pointers.size) change(state, false, false);
  });
  function release(e: PointerEvent) {
    if (pointers.delete(e.pointerId) && !pointers.size) change(state, false, false);
    moved = true;
  }
  surface.addEventListener('pointercancel', release);
  surface.addEventListener('lostpointercapture', release);
  surface.addEventListener('pointerleave', () => hover());
  surface.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      apply({ ...state, zoom: state.zoom * Math.exp(-clamp(delta, -115, 115) * 0.0015) }, true);
    },
    { passive: false },
  );
  plus.addEventListener('click', () => apply({ ...state, zoom: state.zoom * 1.2 }));
  minus.addEventListener('click', () => apply({ ...state, zoom: state.zoom / 1.2 }));
  reset.addEventListener('click', () => apply(initial()));

  surface.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    switch (e.key) {
      case 'ArrowRight':
        apply({ ...state, turn: state.turn + 0.21 }, true);
        break;
      case 'ArrowLeft':
        apply({ ...state, turn: state.turn - 0.21 }, true);
        break;
      case 'ArrowUp':
        apply({ ...state, lift: state.lift + 0.075 }, true);
        break;
      case 'ArrowDown':
        apply({ ...state, lift: state.lift - 0.075 }, true);
        break;
      case '+':
      case '=':
        apply({ ...state, zoom: state.zoom * 1.2 }, true);
        break;
      case '-':
        apply({ ...state, zoom: state.zoom / 1.2 }, true);
        break;
      case 'Home':
      case '0':
        apply(initial(), true);
        break;
      default:
        return;
    }
    e.preventDefault();
  });
  return () => apply(initial());
}
