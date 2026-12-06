import { test, expect } from '@playwright/test';
async function login(page, email = 'customer@shoply.demo') {
  await page.goto('/login');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill('ShoplyDemo2026!');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/account/);
}
test('desktop storefront and mobile layout', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Next-level style/ })).toBeVisible();
  await expect(page.locator('.fashion-card')).toHaveCount(8);
  await page.screenshot({ path: 'docs/home-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'docs/home-mobile.png', fullPage: true });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBeTruthy();
  await page.getByRole('button', { name: 'Toggle menu' }).click();
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Shop', exact: true })
    .click();
  await expect(page).toHaveURL(/shop/);
  expect(errors).toEqual([]);
});
test('search, wishlist, cart, checkout, and order history', async ({ page }) => {
  await login(page);
  const saved = await (await page.request.get('/api/wishlist')).json();
  for (const item of saved)
    await page.request.delete('/api/wishlist/' + item._id, {
      headers: { 'X-Shoply-Client': 'web' },
    });
  await page.goto('/shop');
  await page.getByRole('textbox', { name: 'Search products' }).fill('Burgundy');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.locator('.fashion-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Save Burgundy Belted Coat' }).click();
  await page.goto('/wishlist');
  await expect(
    page.locator('.fashion-product-name').filter({ hasText: 'Burgundy Belted Coat' }),
  ).toBeVisible();
  await page.locator('.fashion-product-name').filter({ hasText: 'Burgundy Belted Coat' }).click();
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await page.goto('/cart');
  await page.getByRole('textbox', { name: 'Promo code' }).fill('HELLO10');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByText('−$12.90')).toBeVisible();
  await page.getByRole('link', { name: 'Continue to checkout' }).click();
  await page.getByLabel('Phone number').fill('+1234567890');
  await page.getByLabel('Street address').fill('123 Demo Lane');
  await page.getByLabel('City', { exact: true }).fill('Demo City');
  await page.getByLabel('Postal code').fill('12345');
  await page.getByLabel('Country', { exact: true }).fill('Demo Country');
  await page.getByRole('button', { name: 'Place order', exact: true }).click();
  await expect(page).toHaveURL(/account\?order=/);
  await expect(page.locator('.status').first()).toContainText('Placed');
  await page.screenshot({ path: 'docs/orders-desktop.png', fullPage: true });
});

test('fashion promotions, featured looks, and header search connect to the catalog', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.fashion-card')).toHaveCount(8);
  await page.getByRole('button', { name: 'Show Classic Denim Jacket' }).click();
  await expect(page.getByRole('heading', { name: /Everyday denim/ })).toBeVisible();
  await page.getByRole('link', { name: 'Shop this look' }).click();
  await expect(
    page.getByRole('heading', { name: 'Classic Denim Jacket', exact: true }),
  ).toBeVisible();
  await page.goto('/');
  await page.getByRole('button', { name: 'Show Midnight Off-Shoulder Dress' }).click();
  await expect(page.getByRole('heading', { name: /Your signature look/ })).toBeVisible();
  await page.getByRole('link', { name: 'Shop this look' }).click();
  await expect(
    page.getByRole('heading', { name: 'Midnight Off-Shoulder Dress', exact: true }),
  ).toBeVisible();
  await page.goto('/');
  await page.getByRole('button', { name: 'Dresses', exact: true }).click();
  await expect(page.locator('.fashion-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'All styles', exact: true }).click();
  await expect(page.locator('.fashion-card')).toHaveCount(8);
  await page.getByRole('link', { name: /THE EVERYDAY ESSENTIAL/ }).click();
  await expect(page.locator('.fashion-card')).toHaveCount(2);
  await expect(page.getByRole('combobox', { name: 'Collection', exact: true })).toHaveValue(/.+/);
  await page.getByRole('textbox', { name: 'Search the store' }).fill('Burgundy');
  await page.getByLabel('Search category', { exact: true }).selectOption({ label: 'Coats' });
  await page.getByRole('button', { name: 'Search store', exact: true }).click();
  await expect(page.locator('.fashion-card')).toHaveCount(1);
  await expect(page.locator('.fashion-product-name')).toHaveText('Burgundy Belted Coat');
});
test('admin dashboard, product editor, category and promotion creation', async ({ page }) => {
  const suffix = Date.now();
  const productName = 'Browser Test Vase ' + suffix;
  const categoryName = 'Browser collection ' + suffix;
  const couponCode = 'BROWSER' + suffix;
  await login(page, 'admin@shoply.demo');
  await page.getByRole('link', { name: 'Open admin dashboard' }).click();
  await expect(page.getByText('Revenue collected')).toBeVisible();
  await page.screenshot({ path: 'docs/admin-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Products', exact: true }).click();
  await page.getByRole('button', { name: 'Add product', exact: true }).click();
  await page.getByLabel('Product name').fill(productName);
  await page.getByLabel('Brand', { exact: true }).fill('STUDIO TEST');
  await page.getByLabel('Description', { exact: true }).fill('A ceramic vase for browser testing.');
  await page.getByLabel('Price (USD)', { exact: true }).fill('45');
  await page.getByLabel('Inventory', { exact: true }).fill('8');
  await page
    .getByLabel('Image URLs')
    .fill('https://images.unsplash.com/photo-1578749556568-bc2c40e68b61');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(
    page.getByRole('button', { name: 'Edit ' + productName, exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Categories', exact: true }).click();
  await page.getByRole('button', { name: 'Add category' }).click();
  await page.getByLabel('Category name').fill(categoryName);
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('heading', { name: categoryName })).toBeVisible();
  await page.getByRole('button', { name: 'Promotions', exact: true }).click();
  await page.getByRole('button', { name: 'Add promotion' }).click();
  await page.getByLabel('Promo code').fill(couponCode);
  await page.getByLabel('Discount (%)').fill('15');
  await page.getByLabel('Expiration date').fill('2030-12-31');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText(couponCode, { exact: true })).toBeVisible();
});

test('fulfillment, verified review, profile update, and catalog controls', async ({ browser }) => {
  test.setTimeout(60000);
  const customer = await browser.newPage();
  await login(customer);
  const catalog = await (await customer.request.get('/api/products?q=Burgundy')).json();
  const product = catalog.products[0];
  const placed = await customer.request.post('/api/orders', {
    headers: { 'X-Shoply-Client': 'web' },
    data: {
      items: [{ product: product._id, quantity: 1 }],
      shipping: {
        name: 'Demo Reviewer',
        address: '1 Test Road',
        city: 'Demo',
        postalCode: '1000',
        country: 'Demo',
        phone: '+1234567890',
      },
      paymentMethod: 'cod',
      requestKey: crypto.randomUUID(),
    },
  });
  expect(placed.status()).toBe(201);
  const order = await placed.json();
  const admin = await browser.newPage();
  await login(admin, 'admin@shoply.demo');
  await admin.goto('/admin');
  await admin.getByRole('button', { name: 'Orders', exact: true }).click();
  const update = admin.getByRole('combobox', { name: `Update order ${order._id.slice(-8)}` });
  for (const status of ['Processing', 'Shipped', 'Delivered']) {
    await update.selectOption(status);
    await expect(
      admin
        .getByRole('row')
        .filter({ hasText: '#' + order._id.slice(-8).toUpperCase() })
        .locator('.status'),
    ).toHaveText(status);
  }
  await customer.goto(`/product/${product._id}`);
  await customer.getByRole('combobox', { name: 'Rating', exact: true }).selectOption('5');
  await customer.getByLabel('Your review').fill('Comfortable sound for my everyday routine.');
  await customer.getByRole('button', { name: 'Submit review' }).click();
  await expect(
    customer.getByText('Comfortable sound for my everyday routine.', { exact: true }),
  ).toBeVisible();
  await customer.goto('/account');
  await customer.getByRole('button', { name: 'Your details' }).click();
  await customer.getByLabel('Name', { exact: true }).fill('Alex Morgan');
  await customer.getByRole('button', { name: 'Save changes' }).click();
  await expect(customer.getByText('Profile updated', { exact: true })).toBeVisible();
  await customer.goto('/shop');
  await customer.getByLabel('Maximum price').selectOption('5000');
  await expect(customer.locator('.fashion-card').first()).toBeVisible();
  await customer.getByLabel('Sort products').selectOption('price-asc');
  await expect(customer.locator('.fashion-product-name').first()).toHaveText('Everyday Black Top');
  await customer.getByRole('button', { name: 'Clear filters' }).click();
  await customer.getByRole('button', { name: 'Page 2', exact: true }).click();
  await expect(customer).toHaveURL(/page=2/);
  await expect(customer.locator('.fashion-card').first()).toBeVisible();
  await customer.close();
  await admin.close();
});

test('guest cart persists, promo survives registration, and mobile checkout is usable', async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/shop?q=Burgundy');
  await page.getByRole('button', { name: 'Add Burgundy Belted Coat to cart' }).click();
  await page.goto('/cart');
  await page.reload();
  await expect(page.locator('.cart-item')).toHaveCount(1);
  await page.getByRole('textbox', { name: 'Promo code' }).fill('HELLO10');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByText('−$12.90')).toBeVisible();
  await page.getByRole('link', { name: 'Continue to checkout' }).click();
  await expect(page).toHaveURL(/login/);
  await page.getByRole('button', { name: 'Create an account', exact: true }).click();
  await page.getByLabel('Your name').fill('Demo New Customer');
  await page.getByLabel('Email address').fill(`browser-${Date.now()}@shoply.demo`);
  await page.getByLabel('Password', { exact: true }).fill('BrowserPassword123!');
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page).toHaveURL(/checkout/);
  await expect(page.getByText('−$12.90')).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBeTruthy();
  await page.screenshot({ path: 'docs/checkout-mobile.png', fullPage: true });
});
