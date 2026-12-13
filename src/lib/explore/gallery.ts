type Photo = { url: string; alt: string };

export function gallery(details: HTMLDialogElement) {
  const viewer = document.querySelector<HTMLDialogElement>('#photo-viewer')!;
  const large = viewer.querySelector('img')!;
  const description = viewer.querySelector('figcaption span')!;
  const enlargedCount = viewer.querySelector('.counter')!;
  let active: HTMLElement | null;
  let photos: Photo[] = [];
  let index = 0;
  let drag: { x: number; y: number; id: number } | undefined;
  let ignoreClick = false;

  function show(step: number) {
    if (!active) return;
    index = (index + step + photos.length) % photos.length;
    const photo = photos[index];
    const small = active.querySelector<HTMLImageElement>('.photo')!;
    small.src = photo.url;
    small.alt = photo.alt;
    active.querySelector('.counter')!.textContent = `${index + 1} / ${photos.length}`;
    if (viewer.open) {
      large.src = photo.url;
      large.alt = photo.alt;
      description.textContent = photo.alt;
      enlargedCount.textContent = `${index + 1} / ${photos.length}`;
    }
  }

  function select(page: HTMLElement) {
    active = page.querySelector<HTMLElement>('[data-gallery]');
    if (!active) return;
    photos = JSON.parse(active.dataset.gallery!);
    index = 0;
    show(0);
  }

  for (const host of [details, viewer]) {
    host.addEventListener('click', (event) => {
      const target = event.target as Element;
      const control = target.closest<HTMLElement>('[data-step]');
      if (control) show(Number(control.dataset.step));
      // Some touch browsers dispatch a delayed click after a swipe. A
      // keyboard or assistive-technology click has no pointer detail.
      if (target.closest('.enlarge') && (!ignoreClick || event.detail === 0)) {
        viewer.showModal();
        show(0);
      }
      if (host === viewer && (target === viewer || target.closest('[data-close]'))) viewer.close();
    });
    host.addEventListener('keydown', (e) => {
      if (!active || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      e.preventDefault();
      show(e.key === 'ArrowRight' ? 1 : -1);
    });

    host.addEventListener('pointerdown', (e) => {
      ignoreClick = false;
      if (!e.isPrimary || !(e.target as Element).closest('.enlarge, .viewer img')) return;
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    // Claim horizontal swipes before the browser starts a fling and consumes
    // the next tap. Vertical scrolling and two-finger zoom stay native.
    for (const photo of host.querySelectorAll<HTMLElement>('.enlarge, .viewer img')) {
      photo.addEventListener(
        'touchmove',
        (e) => {
          if (!drag || e.touches.length !== 1 || !e.cancelable) return;
          const dx = Math.abs(e.touches[0].clientX - drag.x);
          const dy = Math.abs(e.touches[0].clientY - drag.y);
          if (dx > 6 && dx > dy) e.preventDefault();
        },
        { passive: false },
      );
    }
    host.addEventListener('pointercancel', () => {
      drag = undefined;
    });
    host.addEventListener('pointerup', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      drag = undefined;
      if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy)) return;
      ignoreClick = true;
      show(dx < 0 ? 1 : -1);
    });
  }
  return { select, close: () => viewer.close() };
}
