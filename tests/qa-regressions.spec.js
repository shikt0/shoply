import { test, expect } from '@playwright/test';

async function findProduct(page, predicate) {
  for (let n = 1; n <= 10; n++) {
    const response = await page.request.get('/api/products?page=' + n);
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    const product = data.products.find(predicate);
    if (product) return product;
    if (n >= data.pages) break;
  }
  throw new Error('No suitable test product');
}

test('cart respects inventory and warns at quantity limit', async ({ page }) => {
  const product = await findProduct(page, (p) => p.inventory > 0 && p.inventory < 20);
  await page.goto('/product/' + product._id);
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await page.goto('/cart');
  const quantity = page.getByRole('combobox', { name: 'Quantity for ' + product.name });
  await expect(quantity).toBeEnabled();
  await expect(quantity.locator('option')).toHaveCount(product.inventory);
  await quantity.selectOption(String(product.inventory));
  await page.goto('/product/' + product._id);
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(page.getByText('You have reached the available quantity limit')).toBeVisible();
  await page.goto('/cart');
  await expect(quantity).toHaveValue(String(product.inventory));
});

test('coupon survives reload and clears with empty cart', async ({ page }) => {
  const product = await findProduct(page, (p) => p.inventory > 0 && p.price >= 5000);
  await page.goto('/product/' + product._id);
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await page.goto('/cart');
  await page.getByRole('textbox', { name: 'Promo code' }).fill('HELLO10');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByText('Promo savings')).toBeVisible();
  const total = await page.locator('.totals .total strong').innerText();
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Promo code' })).toHaveValue('HELLO10');
  await expect(page.locator('.totals .total strong')).toHaveText(total);
  await page.getByRole('button', { name: 'Remove ' + product.name, exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Your cart has room for good things.' }),
  ).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('shoply-coupon-v1'))).toBeNull();
});

test('invalid product links, page titles and heading hierarchy', async ({ page }) => {
  for (const id of ['invalid-id', '000000000000000000000000']) {
    await page.goto('/product/' + id);
    await expect(page.getByRole('heading', { name: 'Product not found.', level: 1 })).toBeVisible();
    await page.getByRole('link', { name: 'Back to shop' }).click();
    await expect(page).toHaveURL(/\/shop$/);
  }
  await expect(page).toHaveTitle('Shop | Shoply');
  await page.goto('/login');
  await expect(page).toHaveTitle('Sign in | Shoply');
  await expect(page.locator('h1')).toHaveCount(1);
  await page.goto('/unknown-route');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page).toHaveTitle('Page not found | Shoply');
});

test('cart rejects a 51st distinct product', async ({ page }) => {
  const product = await findProduct(page, (p) => p.inventory > 0);
  await page.addInitScript(() => {
    if (localStorage.getItem('shoply-cart-v1')) return;
    localStorage.setItem(
      'shoply-cart-v1',
      JSON.stringify(
        Array.from({ length: 50 }, (_, i) => ({
          _id: (i + 1).toString(16).padStart(24, '0'),
          name: 'Fixture ' + i,
          images: [],
          price: 100,
          quantity: 1,
        })),
      ),
    );
  });
  await page.goto('/product/' + product._id);
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(page.getByText('Your cart can hold up to 50 different products')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('shoply-cart-v1')).length)).toBe(
    50,
  );
});

test('lost checkout response recovers existing order after refresh', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/login');
  await page.getByRole('button', { name: 'Create an account', exact: true }).click();
  await page.getByLabel('Your name').fill('QA Recovery');
  await page.getByLabel('Email address').fill('recovery-' + Date.now() + '@shoply.demo');
  await page.getByLabel('Password', { exact: true }).fill('TestRecovery2026!');
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page).toHaveURL(/account/);
  const product = await findProduct(page, (p) => p.inventory > 1);
  await page.goto('/product/' + product._id);
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await page.goto('/cart');
  await page.getByRole('link', { name: 'Continue to checkout' }).click();
  await page.getByLabel('Phone number').fill('+1234567890');
  await page.getByLabel('Street address').fill('1 Fictional QA Lane');
  await page.getByLabel('City', { exact: true }).fill('Demo City');
  await page.getByLabel('Postal code').fill('12345');
  await page.getByLabel('Country', { exact: true }).fill('Demo Country');
  let order;
  await page.route('**/api/orders', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    const response = await route.fetch();
    expect(response.status()).toBe(201);
    order = await response.json();
    await route.abort();
  });
  await page.getByRole('button', { name: 'Place order', exact: true }).click();
  await expect.poll(() => !!order).toBeTruthy();
  await expect(
    page.getByText('If your last attempt was interrupted', { exact: false }),
  ).toBeVisible();
  await page.reload();
  await expect(page).toHaveURL(/account\?order=/);
  const orders = await (await page.request.get('/api/orders')).json();
  expect(orders).toHaveLength(1);
  expect(orders[0]._id).toBe(order._id);
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem('shoply-cart-v1') || '[]').length),
    )
    .toBe(0);
});
