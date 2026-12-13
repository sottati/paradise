import { expect, test, type Page } from '@playwright/test';

const cabins = [
  { id: 'casa-paradise', title: 'Casa Paradise', capacity: 6, photos: 12 },
  { id: 'del-mar', title: 'Cabaña Del Mar', capacity: 4, photos: 7 },
  { id: 'rincon', title: 'Cabaña Rincón', capacity: 2, photos: 7 },
];

async function visit(page: Page, hash = '') {
  await page.goto('/' + hash);
  await expect(page.locator('body')).toHaveClass(/ready/);
  await page.evaluate(() => document.fonts.ready);
}

async function expectPage(page: Page, id: string) {
  await expect(page.locator(`#details[open] [data-page="${id}"]`)).toBeVisible();
  await expect(page).toHaveURL(new RegExp('#' + id + '$'));
}

test('all roof labels open the matching cabin with its own gallery and booking link', async ({ page }) => {
  await visit(page);
  const details = page.locator('#details');
  for (const { id, title, capacity, photos } of cabins) {
    const pin = page.locator(`.house-label[data-panel="${id}"]`);
    await pin.click();
    await expectPage(page, id);
    const article = details.locator('article:visible');
    await expect(article.getByRole('heading')).toHaveText(title);
    await expect(article.locator('.eyebrow')).toContainText(`Hasta ${capacity} personas`);
    await expect(article.locator('a.ink-button')).toHaveAttribute('href', 'https://wa.link/ob3h9i');
    await expect(article.locator('.counter')).toHaveText(`1 / ${photos}`);
    await article.getByLabel('Foto anterior').click();
    await expect(article.locator('.counter')).toHaveText(`${photos} / ${photos}`);
    await article.getByLabel('Ampliar foto').click();
    const viewer = page.locator('#photo-viewer');
    await expect(viewer).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(viewer.locator('.counter')).toHaveText(`1 / ${photos}`);
    await expect
      .poll(() => viewer.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(500);
    await page.keyboard.press('Escape');
    await expect(viewer).not.toBeVisible();
    await expect(details).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(details).not.toBeVisible();
    await expect(pin).toBeFocused();
  }
});

test('the 3D buildings can be picked directly, while a drag rotates the garden', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await visit(page);
  for (const [id, x, y] of [
    ['casa-paradise', 702, 524],
    ['del-mar', 857, 313],
    ['rincon', 560, 307],
    ['complejo', 581, 646],
    ['complejo', 408, 622],
  ] as const) {
    await page.mouse.click(x, y);
    await expectPage(page, id);
    await page.goBack();
    await expect(page.locator('#details')).not.toBeVisible();
  }
  const pin = page.locator('[data-marker=del-mar]');
  const position = () => pin.evaluate((el) => el.style.transform);
  const original = await position();
  await page.mouse.move(420, 536);
  await page.mouse.down();
  await page.mouse.move(710, 592, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator('#details')).not.toBeVisible();
  await expect.poll(position).not.toEqual(original);
  const rotated = await position();
  await page.getByLabel('Acercar').click();
  await expect.poll(position).not.toEqual(rotated);
  await page.getByLabel('Restablecer vista').click();
  await expect.poll(position).toEqual(original);
  await page.locator('#orbit').press('ArrowLeft');
  await expect.poll(position).not.toEqual(original);
  await page.keyboard.press('Home');
  await expect.poll(position).toEqual(original);
});

test('direct links, menu navigation, history, lighting and opt-in sound', async ({ page }) => {
  const panoramas: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/scene/dusk.webp')) panoramas.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await visit(page, '#del-mar');
  await expectPage(page, 'del-mar');
  await page.getByRole('link', { name: 'Ver Cabaña Rincón' }).click();
  await expectPage(page, 'rincon');
  await page.getByLabel('Cerrar', { exact: true }).click();
  await expect(page).toHaveURL('/');
  await page.getByRole('button', { name: 'Cabañas' }).click();
  await page.locator('#houses-list a').first().click();
  await expectPage(page, 'casa-paradise');
  await page.locator('article:visible .next-cabin').click();
  await expectPage(page, 'del-mar');
  await page.goBack();
  await expect(page.locator('#details')).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Cabañas' })).toBeFocused();
  expect(panoramas).toHaveLength(0);
  await page.getByLabel('Noche').click();
  await expect(page.locator('body')).toHaveClass(/night/);
  expect(panoramas).toHaveLength(1);
  const sound = page.getByLabel('Sonido ambiente');
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('link', { name: 'Opiniones' }).click();
  await expect(page.locator('.reviews blockquote')).toHaveCount(6);
  await page.keyboard.press('Escape');
  const map = page.locator('#details iframe');
  await expect(map).not.toHaveAttribute('src');
  await page.route('https://www.google.com/maps/**', (route) => route.fulfill({ body: '' }));
  await page.getByRole('link', { name: 'Ubicación' }).click();
  await expect(map).toHaveAttribute('src', /^https:\/\/www.google.com\/maps\/embed/);
  const directions = await page.getByRole('link', { name: 'Abrir en Google Maps' }).getAttribute('href');
  expect(new URL(directions!).searchParams.get('destination')).toBe('-38.1759253,-57.6533759');
});

test.describe('touch', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });

  test('touch navigation and gallery controls fit a phone', async ({ page }) => {
    await visit(page);
    await page.getByLabel('Menú', { exact: true }).tap();
    await page.locator('#mobile-links [data-panel=rincon]').tap();
    await expectPage(page, 'rincon');
    await page.locator('article:visible [data-step="1"]').tap();
    await expect(page.locator('article:visible .counter')).toHaveText('2 / 7');
    const session = await page.context().newCDPSession(page);
    for (const [index, x] of [280, 210, 110, 60].entries()) {
      await session.send('Input.dispatchTouchEvent', {
        type: index === 0 ? 'touchStart' : 'touchMove',
        touchPoints: [{ x, y: 245 }],
      });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.locator('article:visible .counter')).toHaveText('3 / 7');
    await expect(page.locator('#photo-viewer')).not.toBeVisible();
    await page.getByLabel('Cerrar', { exact: true }).tap();
    await expect(page.locator('#details')).not.toBeVisible();
    await page.touchscreen.tap(253, 342);
    await expectPage(page, 'del-mar');
  });

  test('without WebGL the poster keeps houses, night and reservations available', async ({ page }) => {
    await page.addInitScript(() => {
      const proto = HTMLCanvasElement.prototype;
      proto.getContext = new Proxy(proto.getContext, {
        apply: (get, canvas, args) => (args[0] === 'webgl2' ? null : Reflect.apply(get, canvas, args)),
      });
    });
    await page.goto('/');
    await expect(page.locator('body')).toHaveClass(/still/);
    await expect(page.getByLabel('Acercar')).not.toBeVisible();
    const image = page.locator('.backdrop img');
    await expect(image).toHaveJSProperty('naturalWidth', 768);
    await page.touchscreen.tap(253, 342);
    await expectPage(page, 'del-mar');
    await page.goBack();
    await page.getByLabel('Noche').tap();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.currentSrc))
      .toMatch(/garden-phone-night.webp$/);
    for (const { id } of cabins) {
      await page.locator(`.house-label[data-panel="${id}"]`).tap();
      await expectPage(page, id);
      await page.getByLabel('Cerrar', { exact: true }).tap();
    }
  });
});

test.describe('static HTML', () => {
  test.use({ javaScriptEnabled: false });

  test('offers working cabin links without loading the 3D engine', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.map-controls')).not.toBeVisible();
    await expect(page.locator('.backdrop img')).toBeVisible();
    for (const { id } of cabins) {
      const link = page.locator(`.house-label[data-panel="${id}"]`);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', `/cabanas/${id}/`);
      expect((await page.request.get(`/cabanas/${id}/`)).ok()).toBe(true);
    }
  });
});
