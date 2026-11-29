import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';

const frame = async (page) => createHash('sha256').update(await page.locator('#tree-canvas').evaluate((canvas) => canvas.toDataURL())).digest('hex');

test.use({ timezoneId: 'Asia/Seoul' });
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-28T03:00:00Z'));
});

test('only the Christmas scene is shown, without an on-screen control bar', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#tree-canvas')).toBeVisible();
  await expect(page.getByRole('toolbar')).toHaveCount(0);
  await expect(page.locator('button, summary, input')).toHaveCount(0);
  expect(await page.locator('body').innerText()).toBe('');
});

test('the real local clock updates at midnight even while the room is paused', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-28T14:59:30Z'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const canvas = page.locator('#tree-canvas');
  await expect(canvas).toHaveAttribute('aria-description', '현재 시각 23:59');
  const before = await frame(page);
  await page.clock.setFixedTime(new Date('2026-11-28T15:00:00Z'));
  await expect(canvas).toHaveAttribute('aria-description', '현재 시각 00:00');
  expect(await frame(page)).not.toBe(before);
  const after = await frame(page);
  await page.waitForTimeout(150);
  expect(await frame(page)).toBe(after);
});

test('the room fills the former black margins on desktop and mobile', async ({ page }) => {
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const coloredPixels = await page.locator('#tree-canvas').evaluate(canvas => {
      const pixels = canvas.getContext('2d').getImageData(0, 0, 100, 80).data;
      let count = 0;
      for (let i = 0; i < pixels.length; i += 4) if (pixels[i] + pixels[i + 1] + pixels[i + 2] > 24) count++;
      return count;
    });
    expect(coloredPixels).toBeGreaterThan(100);
  }
});

test('the ASCII scene draws and animates without browser errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const canvas = page.locator('#tree-canvas');
  await expect(canvas).toBeVisible();
  expect(await page.locator('body').innerText()).toBe('');
  const bounds = await canvas.boundingBox();
  expect(bounds.x).toBe(0);
  expect(bounds.y).toBe(0);
  expect(bounds.width).toBe(1440);
  expect(bounds.height).toBe(1000);
  const visiblePixels = await canvas.evaluate((element) => {
    const pixels = element.getContext('2d').getImageData(0, 0, element.width, element.height).data;
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i] + pixels[i + 1] + pixels[i + 2] > 24) count++;
    return count;
  });
  expect(visiblePixels).toBeGreaterThan(1000);
  const before = await frame(page);
  await expect.poll(() => frame(page)).not.toBe(before);
  expect(errors).toEqual([]);
});

test('pause freezes the scene and play resumes it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#tree-canvas').press('Space');
  const paused = await frame(page);
  await page.waitForTimeout(250);
  expect(await frame(page)).toBe(paused);
  await page.locator('#tree-canvas').press('Space');
  await expect.poll(() => frame(page)).not.toBe(paused);
});

test('keyboard themes, snow, dragging and reset work without a control bar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const canvas = page.locator('#tree-canvas');
  const classic = await frame(page);
  await canvas.press('2');
  expect(await frame(page)).not.toBe(classic);
  const golden = await frame(page);
  await canvas.press('s');
  expect(await frame(page)).not.toBe(golden);
  const beforeDrag = await frame(page);
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  expect(await frame(page)).not.toBe(beforeDrag);
  await canvas.press('r');
  expect(await frame(page)).toBe(classic);
});

test('saving downloads a valid PNG of the current scene', async ({ page }) => {
  await page.goto('/');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#tree-canvas').press('d');
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('christmas-2026.png');
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const bytes = Buffer.concat(chunks);
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(bytes.length).toBeGreaterThan(10_000);
});

for (const width of [320, 1920]) {
  test(`PNG background covers every pixel at a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#tree-canvas').press('d');
    const stream = await (await downloadPromise).createReadStream();
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    const source = `data:image/png;base64,${Buffer.concat(chunks).toString('base64')}`;
    const transparentPixels = await page.evaluate(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i] !== 255) transparent++;
      return transparent;
    }, source);
    expect(transparentPixels).toBe(0);
  });
}

test('reduced motion starts still and explicit play animates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const after = await frame(page);
  await page.waitForTimeout(150);
  expect(await frame(page)).toBe(after);
  const still = await frame(page);
  await page.waitForTimeout(250);
  expect(await frame(page)).toBe(still);
  await page.locator('#tree-canvas').press('Space');
  await expect.poll(() => frame(page)).not.toBe(still);
});

test('mobile layout has no horizontal overflow and controls stay reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#tree-canvas')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const beforeTheme = await frame(page);
  await page.locator('#tree-canvas').press('3');
  expect(await frame(page)).not.toBe(beforeTheme);
  await page.screenshot({ path: 'test-results/mobile.png', fullPage: true });
});

test('keyboard rotation and pointer cancellation keep the scene usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const canvas = page.locator('#tree-canvas');
  const before = await frame(page);
  await canvas.press('ArrowRight');
  expect(await frame(page)).not.toBe(before);
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(canvas).toHaveCSS('cursor', 'grabbing');
  await canvas.dispatchEvent('pointercancel');
  await expect(canvas).toHaveCSS('cursor', 'grab');
  const cancelled = await frame(page);
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2);
  expect(await frame(page)).toBe(cancelled);
  await page.mouse.up();
});

test('the narrowest layout renders using only locally served assets', async ({ page }) => {
  const externalRequests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname !== '127.0.0.1') externalRequests.push(request.url());
  });
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('#tree-canvas')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(externalRequests).toEqual([]);
});
