import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
const page = await browser.newPage();
for (const width of [1364, 768, 390]) {
  await page.setViewportSize({ width, height: 960 });
  for (const [name, path] of [
    ['home', '/'],
    ['shop', '/shop'],
    ['cart', '/cart'],
    ['collections', '/collections'],
    ['login', '/login'],
  ]) {
    await page.goto('http://127.0.0.1:5188' + path);
    await page.locator('main').waitFor();
    if (name === 'home' || name === 'shop') await page.locator('.fashion-card').first().waitFor();
    if (name === 'collections') await page.locator('.collection-tile').first().waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = 'eager';
          return i.decode().catch(() => {});
        }),
      );
    });
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `${name} ${width} overflow`,
    );
    const frame = await page.locator('#root').evaluate((e) => {
      const r = e.getBoundingClientRect(),
        s = getComputedStyle(e);
      return {
        left: r.left,
        right: innerWidth - r.right,
        border: s.borderBottomWidth,
        radius: s.borderBottomLeftRadius,
      };
    });
    assert.ok(Math.abs(frame.left - frame.right) < 1, `${name} frame off center`);
    assert.equal(frame.border, '0px');
    await page.screenshot({
      path: `docs/shoply-page-${name}-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    });
  }
}
console.log(
  '15 page/viewport checks passed: centered borderless page shell and no horizontal overflow.',
);
await browser.close();
