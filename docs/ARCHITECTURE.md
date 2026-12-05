# Architecture and security

## Decisions

React and Vite provide the client application; Tailwind v4 is integrated through the Vite plugin. A custom CSS design system supplies the editorial layout, ivory, ink, and olive palette, fluid spacing, mobile grids, focus states, and reduced-motion behavior. Context manages the small global session/cart state. Admin code is lazy-loaded separately.

Express 5 handles async route errors. Mongoose encapsulates persistence. Zod constructs allowlisted request objects, discarding unknown fields instead of accepting client role, price, or operator updates. The commerce service owns money and inventory decisions. Database-dependent integration tests use a real single-node replica set, not mocked Mongoose.

## Collections

| Model | Relationships and indexes | Purpose |
| --- | --- | --- |
| User | Unique lowercase email; Product wishlist refs | bcrypt password, role, active state, token version |
| Category | Unique name | Shared catalog taxonomy |
| Product | Category ref; active/category/price index; name/description/brand text index | Price cents, images, inventory, featured, rating aggregates |
| Order | User and Product refs; unique user/requestKey; user/createdAt index | Immutable item snapshots, address, totals, status history |
| Review | Unique user/product pair | One review per delivered-purchase customer |
| Coupon | Unique uppercase code | Percentage, minimum spend, expiry, active flag |

## Authentication and authorization

- bcrypt cost 12; passwords are 10–72 characters and no more than 72 UTF-8 bytes.
- HS256 JWTs expire in seven days and validate issuer/audience/algorithm.
- Cookies are HTTP-only, SameSite=Lax, path-scoped to `/api`, and Secure in production.
- Every authenticated request reloads the user and checks `active` and `tokenVersion`.
- Logout, password changes, administrator provisioning, and access changes revoke older tokens.
- Role comes from the database; registration cannot set admin privilege.
- Customers can only retrieve their own orders. Admin middleware protects all management endpoints.
- Reviews require a Delivered order containing the requested product.

## Request safety

Mutations require `X-Shoply-Client: web`. Cross-site browsers must preflight this header; CORS only permits the explicitly configured storefront origins. Mutations with an Origin header outside that allowlist are rejected. SameSite cookies add another layer. Browser traffic should use the same-origin Vercel rewrite; do not switch to cross-site cookie transport without revisiting this design.

Helmet supplies API security headers. Vercel headers restrict frontend script sources, framing, base URI, forms, and connections. React escapes text content; the application does not render raw HTML. Image URLs must be HTTPS and are rendered as images, never fetched by the server. Input sizes, pagination, quantities, numeric ranges, and body size are bounded. Authentication has a tighter rate limiter than ordinary API requests.

No user-supplied MongoDB operators are spread into queries. IDs are validated, query fields are constructed explicitly, and validation errors are separated from generic internal errors. Credentials are excluded from user responses. Secrets are runtime-only environment values.

## Transactions and concurrency

A quote is advisory. Checkout recalculates it inside the transaction, reads current product and coupon records, conditionally decrements stock, and inserts the order. A concurrent inventory write causes the transaction to retry and reread current stock. Duplicate checkout request keys converge to the existing order.

Fulfillment is a transaction that checks the current state. Cancellation cannot run twice and inventory restoration commits with the cancellation. Review updates and cached product rating/count updates share a transaction.

## Operational boundaries

Use a replica set, a least-privilege database user, and a small connection pool. Index initialization completes before HTTP startup. Health reports unavailable if the database disconnects. SIGTERM drains HTTP requests and closes MongoDB, with a bounded shutdown deadline.

The server currently logs internal errors to standard error. It has no external error collector, distributed rate-limit store, alerting, or backup automation. Admin management/history endpoints have explicit record caps. Production readiness requires validating the actual deployed proxy/cookies, operational setup, business rules, and integrations; a local test pass cannot establish those properties.
