import { gallery } from './gallery';

function menus() {
  const controls = document.querySelectorAll<HTMLButtonElement>('[data-menu]');
  let current: HTMLButtonElement | undefined;

  function close(restore = false) {
    if (!current) return;
    document.getElementById(current.getAttribute('aria-controls')!)!.hidden = true;
    current.setAttribute('aria-expanded', 'false');
    if (restore) current.focus();
    current = undefined;
  }

  for (const button of controls) {
    button.addEventListener('click', () => {
      const visible = current === button;
      close();
      if (visible) return;
      current = button;
      document.getElementById(button.getAttribute('aria-controls')!)!.hidden = false;
      button.setAttribute('aria-expanded', 'true');
    });
  }
  function outside(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('[data-menu], .house-menu, .mobile-nav')) close();
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close(true);
  });
  window.addEventListener('resize', () => {
    if (current && !current.offsetWidth) close();
  });
  return close;
}

/** All entry points share the same dialog. A visit adds one history entry,
 * so Back returns to the exact camera position even after switching cabins. */
export function navigation(onPanel: (id?: string) => void, home: () => void) {
  const details = document.querySelector<HTMLDialogElement>('#details')!;
  const content = details.querySelector<HTMLElement>('.detail-content')!;
  const pages = [...details.querySelectorAll<HTMLElement>('[data-page]')];
  const closeMenu = menus();
  const photos = gallery(details);
  let opener: HTMLElement | undefined;

  function sync() {
    const id = location.hash.slice(1);
    const match = pages.find((p) => p.dataset.page === id);
    photos.close();
    if (!match) {
      if (details.open) {
        details.close();
        document.body.classList.remove('inside');
        onPanel();
        opener?.focus({ preventScroll: true });
        opener = undefined;
      }
      return;
    }

    for (const page of pages) page.hidden = page !== match;
    details.setAttribute('aria-labelledby', `title-${id}`);
    photos.select(match);
    const map = match.querySelector('iframe');
    if (map && !map.hasAttribute('src')) map.src = map.dataset.src!;
    document.body.classList.add('inside');
    if (!details.open) details.showModal();
    details.querySelector<HTMLButtonElement>('[data-close]')!.focus({ preventScroll: true });
    content.scrollTop = 0;
    onPanel(id);
  }

  function open(id: string, trigger?: HTMLElement) {
    if (!details.open) {
      const toggle = document.querySelector<HTMLButtonElement>('[data-menu][aria-expanded=true]');
      opener = toggle ?? trigger ?? document.getElementById('orbit')!;
      closeMenu();
      history.pushState({ paradise: true }, '', '#' + id);
    } else {
      history.replaceState(history.state, '', '#' + id);
    }
    sync();
  }

  function close() {
    if (history.state?.paradise) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      sync();
    }
  }

  window.addEventListener('hashchange', sync);
  details.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  details.addEventListener('click', (event) => {
    if (event.target === details || (event.target as Element).closest('[data-close]')) close();
  });
  document.querySelectorAll<HTMLAnchorElement>('[data-panel]').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      open(link.dataset.panel!, link);
    });
  });
  document.querySelector('[data-home]')!.addEventListener('click', (e) => {
    e.preventDefault();
    closeMenu();
    home();
  });
  sync();
  return open;
}
