import { clamp, type Project, type Viewport } from './camera';
import { houses, sites } from './plan';

export function markers() {
  const header = document.querySelector<HTMLElement>('.site-header')!;
  const ambience = document.querySelector<HTMLElement>('.ambience')!;
  const controls = document.querySelector<HTMLElement>('.view-tools')!;
  let top: number, bottom: number, tools: DOMRect;
  const pins = houses.map((id) => {
    const parent = document.querySelector<HTMLElement>(`[data-marker="${id}"]`)!;
    const label = parent.querySelector('a')!;
    const stem = parent.querySelector<HTMLElement>('.leader')!;
    parent.style.left = parent.style.top = '0';
    return { id, parent, label, stem, width: 0, height: 0 };
  });

  function measure() {
    top = header.getBoundingClientRect().bottom + 12;
    bottom = ambience.getBoundingClientRect().top - 12;
    tools = controls.getBoundingClientRect();
    for (const pin of pins) {
      pin.parent.hidden = false;
      pin.width = pin.label.offsetWidth;
      pin.height = pin.label.offsetHeight;
    }
  }

  function place(project: Project, screen: Viewport) {
    const small = screen.width <= 600 || screen.height <= 520;
    const length = clamp(screen.height * 0.075, small ? 40 : 54, small ? 49 : 78);
    const positioned = pins
      .map((pin) => {
        const site = sites[pin.id];
        const anchor = project([site.x, site.height - 0.05, site.z]);
        pin.parent.hidden =
          anchor.x < -12 || anchor.x > screen.width + 12 || anchor.y < 0 || anchor.y > screen.height + 16;
        const left = pin.width / 2 + (small ? 8 : 18);
        const x = clamp(anchor.x, left, screen.width - left);
        // Ease the label upward as its right edge approaches the zoom controls.
        const clearance = Math.max(0, tools.left - 12 - x - pin.width / 2);
        const floor = Math.min(bottom, tools.top - 12 + clearance * 2);
        const gap = pin.id === 'casa-paradise' ? length * 0.84 : length;
        const y = clamp(anchor.y - gap, top + pin.height / 2, floor - pin.height / 2);
        return { ...pin, x, y, anchor };
      })
      .filter((pin) => !pin.parent.hidden)
      .sort((a, b) => a.y - b.y);

    // Reserve space above the zoom controls even when several roofs line
    // up during a turn. Then push any stack at the header back into view.
    function separate(direction: 1 | -1) {
      for (const [i, pin] of positioned.entries()) {
        for (const prev of positioned.slice(0, i)) {
          if (Math.abs(pin.x - prev.x) >= (pin.width + prev.width) / 2 + 9) continue;
          const gap = (pin.height + prev.height) / 2 + 10;
          if ((pin.y - prev.y) * direction < gap) pin.y = prev.y + gap * direction;
        }
        if (direction === 1) pin.y = Math.max(pin.y, top + pin.height / 2);
      }
    }
    positioned.reverse();
    separate(-1);
    positioned.reverse();
    separate(1);
    for (const pin of positioned) {
      const dx = pin.anchor.x - pin.x,
        dy = pin.anchor.y - pin.y;
      pin.parent.style.transform = `translate3d(${Math.round(pin.x)}px, ${Math.round(pin.y)}px, 0)`;
      pin.stem.style.height = Math.hypot(dx, dy) + 'px';
      pin.stem.style.transform = `rotate(${Math.atan2(-dx, dy)}rad)`;
    }
  }

  function hover(id?: string) {
    for (const pin of pins) pin.parent.classList.toggle('emphasis', pin.id === id);
  }

  measure();
  return { measure, place, hover };
}
