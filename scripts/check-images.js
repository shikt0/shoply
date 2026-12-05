import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage();
const failures = [];
for (const path of ['/shop', '/shop?page=2']) {
  await page.goto('http://127.0.0.1:5188' + path);
  await page.locator('.product-card').first().waitFor();
  const broken = await page.locator('.product-image img').evaluateAll(async (images) => {
    await Promise.all(images.map((i) => i.decode().catch(() => {})));
    return images.filter((i) => !i.naturalWidth).map((i) => ({ name: i.alt, url: i.src }));
  });
  failures.push(...broken);
}
console.log(JSON.stringify({ brokenImages: failures }, null, 2));
await browser.close();
if (failures.length) process.exitCode = 1;
