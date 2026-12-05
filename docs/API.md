# REST API

Base URL: `/api`. JSON requests and responses. Mutations require `Content-Type: application/json` and `X-Shoply-Client: web`. Browser requests include credentials. Authentication uses the `shoply_session` HTTP-only cookie, not a token in localStorage. Errors return `{ "message": "..." }`.

## Public and authentication

| Method | Path | Body / query | Result |
| --- | --- | --- | --- |
| GET | `/health` | — | 200 ready / 503 disconnected |
| POST | `/auth/register` | name, email, password | 201 user + cookie |
| POST | `/auth/login` | email, password | user + cookie |
| GET | `/auth/me` | signed in | current user |
| PATCH | `/auth/me` | name, optional currentPassword/newPassword | updated user + rotated cookie |
| POST | `/auth/logout` | signed in | revoke sessions, clear cookie |
| GET | `/categories` | — | category array |
| GET | `/products` | q, category, min, max, sort, page, limit, featured, collection, deals | products, total, page, pages |
| GET | `/products/:id` | — | active product with category |
| GET | `/products/:id/reviews` | — | most recent 100 reviews |
| POST | `/cart/quote` | items, optional coupon | server-calculated line items/totals |

`min` and `max` are integer cents. Sort values: `newest`, `price-asc`, `price-desc`, `rating`. Defaults: page 1, limit 12; limit max 24. `featured` is `true` or `false`. Full-text search uses MongoDB's text index; it matches words rather than arbitrary substrings.

## Customers

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| GET | `/wishlist` | — | active saved products |
| PUT | `/wishlist/:id` | — | idempotently save |
| DELETE | `/wishlist/:id` | — | remove |
| POST | `/orders` | items, coupon, shipping, paymentMethod, requestKey | 201 order (or prior order for retry) |
| GET | `/orders` | — | newest 100 own orders |
| GET | `/orders/:id` | — | own order; admin may retrieve any |
| POST | `/products/:id/reviews` | rating 1–5, comment 1–1200 chars | create/update own review after delivery |

Checkout example (replace product ID with an actual catalog ID):

```json
{
  "items": [{ "product": "507f1f77bcf86cd799439011", "quantity": 1 }],
  "coupon": "HELLO10",
  "shipping": {
    "name": "Demo Customer",
    "address": "123 Demo Lane",
    "city": "Demo City",
    "postalCode": "12345",
    "country": "Demo Country",
    "phone": "+1234567890"
  },
  "paymentMethod": "cod",
  "requestKey": "123e4567-e89b-42d3-a456-426614174000"
}
```

Use a fresh UUID for a new checkout and the same UUID when retrying the same checkout. Cart lines must be unique, with 1–20 units per product and at most 50 lines. Client-provided prices/totals are ignored. Coupon defaults to an empty string.

## Administrators

All `/admin/*` routes require an authenticated active administrator.

| Method | Path | Contract |
| --- | --- | --- |
| GET | `/admin/stats` | delivered revenue, order/customer/product counts, five recent orders |
| GET/POST | `/admin/products` | list / create product |
| PATCH/DELETE | `/admin/products/:id` | replace editable fields / archive |
| GET/POST | `/admin/categories` | list / create with name, description |
| PATCH/DELETE | `/admin/categories/:id` | edit / delete only if no product references exist |
| GET | `/admin/orders` | newest 500 orders with customer name/email |
| PATCH | `/admin/orders/:id` | status: Processing, Shipped, Delivered, or Cancelled |
| GET | `/admin/customers` | newest 500 customer records, no passwords |
| PATCH | `/admin/customers/:id` | active boolean; revokes existing sessions |
| GET/POST | `/admin/coupons` | list / create promotion |
| PATCH/DELETE | `/admin/coupons/:id` | edit / delete promotion |

Products require name, brand, description, category ID, positive integer price cents, nonnegative inventory, 1–6 HTTPS image URLs. Optional compareAt defaults to 0; featured defaults to false. Product PATCH expects the complete editable contract.

Coupons require an alphanumeric code (3–24 characters), integer percent (1–70), integer minSubtotal cents, ISO datetime expiresAt, and optional active (default true). PATCH expects the complete editable contract.

## Error semantics

- 400: invalid request, missing/expired coupon, unavailable product.
- 401: absent, expired, revoked, or disabled-account session; invalid credentials.
- 403: insufficient role, invalid origin/protection header, ineligible review.
- 404: missing resource or inaccessible order.
- 409: unique conflict, insufficient stock, forbidden status transition, referenced category.
- 429: request rate limit exceeded.
- 500: unexpected error; internal details stay out of API responses.


`collection` accepts `fashion` or `lifestyle`; `deals=true` selects products whose compare-at price exceeds their price. Product records use `catalogGroup` for this classification. Admin image inputs accept HTTPS URLs or local `/assets/name.png` and `/assets/name.webp` paths with lowercase letters, digits, and hyphens only.
