import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const pass = process.argv[2] || 'final';
const b = await chromium.launch();
const p = await b.newPage();
for (const [label, width, height] of [
  ['desktop', 1440, 1000],
  ['tablet', 768, 1024],
  ['mobile', 390, 844],
]) {
  await p.setViewportSize({ width, height });
  await p.goto('http://127.0.0.1:5188/');
  await p.locator('.fashion-card').first().waitFor();
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((i) => {
        i.loading = 'eager';
        return i.decode();
      }),
    );
  });
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    `${label} overflow`,
  );
  assert.equal(await p.locator('.shoply-product-grid .fashion-card').count(), 8);
  await p.screenshot({
    path: `docs/shoply-${pass}-${label}.png`,
    fullPage: true,
    animations: 'disabled',
  });
  if (label === 'desktop')
    await p.screenshot({ path: `docs/shoply-${pass}-hero.png`, animations: 'disabled' });
  console.log(`${label}: images decoded, 8 products, no page overflow`);
}
await b.close();
