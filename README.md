# Shoply — Your next favorites.

A MERN fashion storefront with a search-focused retail layout, charcoal and orange accents, rounded product cards, and fashion photography. Includes transactional checkout and an integrated store-management dashboard. See [design notes](docs/DESIGN.md) and [artwork notes](docs/ASSETS.md).

Built for portfolio walkthroughs and interview demonstrations. This is a demo store: it does not ship real products or collect online payments. See [verification](docs/VERIFICATION.md) for the exact checks performed and remaining limitations.

## Preview

![Shoply desktop storefront](docs/home-desktop.png)

| Mobile storefront | Store management |
| --- | --- |
| ![Mobile storefront](docs/home-mobile.png) | ![Admin dashboard](docs/admin-desktop.png) |

## What is included

- Responsive homepage, three selectable featured looks, fashion collections, live catalog offers, skeletons, empty states, and toast feedback.
- Product catalog with full-text search, category and price filters, deterministic sorting, and pagination.
- JWT registration/login, profile and password editing, revocable sessions, and customer/admin authorization.
- Browser-persisted shopping cart, account-persisted wishlist, server-calculated quotes, promo codes, shipping form, and cash-on-delivery checkout.
- Order history and timestamped tracking; one editable review per verified delivered purchase.
- Admin overview, product/image URL/price/inventory editing, category management, customer enable/disable controls, order fulfillment, and promotional codes.
- Six indexed Mongoose models, Zod request validation, Helmet, rate limits, origin checks, CSRF request protection, and centralized errors.
- Seed catalog with 16 fashion products across six categories, plus the original 16 lifestyle products retained for existing demonstrations. Includes STYLE25, HELLO10, and opt-in demo accounts.
- API integration tests, browser tests, a [CI workflow template](docs/CI.md), Render Blueprint, and Vercel configuration helper.

## Quick start: no database account required

Requirements: Node.js **22.15+**, npm, and internet access for the initial npm/MongoDB downloads.

```sh
npm ci
npm run demo
```

In another terminal:

```sh
npm run dev -w client
```

Open **http://127.0.0.1:5188**. The demo command starts a real temporary MongoDB replica set, seeds the catalog and accounts, and starts Express on port 4000. It uses `mongodb-memory-server` only for local development/testing. Its first run downloads MongoDB (the Windows archive is large). All demo data disappears when the process stops. Never deploy this runner.

| Account | Email | Password |
| --- | --- | --- |
| Customer | `customer@shoply.demo` | `ShoplyDemo2026!` |
| Administrator | `admin@shoply.demo` | `ShoplyDemo2026!` |

Demo credentials are public and must never be used for a real store. `SEED_DEMO=true` is rejected when the seed script runs with `NODE_ENV=production`.

## Persistent development database

Use MongoDB Atlas or a local MongoDB **replica set**; standalone MongoDB cannot run the checkout transactions.

```sh
cp server/.env.example server/.env
cp client/.env.example client/.env
# Edit server/.env with your database URI and a random JWT secret.
npm run seed
npm run dev
```

PowerShell supports `Copy-Item` instead of `cp`. `npm run dev` starts both workspaces. The seed script skips an existing catalog and never drops a database. For a clean catalog, use a new database name.

### Environment variables

| Variable | Location | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | server | Atlas URI or replica-set URI; required |
| `JWT_SECRET` | server | Random secret of at least 32 characters; required |
| `CLIENT_ORIGIN` | server | Comma-separated exact storefront origins, without trailing slashes |
| `PORT` | server | HTTP port, default 4000; Render supplies it |
| `NODE_ENV` | server | Set `production` for secure session cookies |
| `SEED_DEMO` | seed only | `true` creates public demo accounts outside production |
| `VITE_API_URL` | client | Keep `/api` for the same-origin proxy |
| `API_PROXY_TARGET` | Vite development | Default `http://127.0.0.1:4000` |
| `MONGOMS_SYSTEM_BINARY` | tests/demo | Optional path to an already-installed `mongod` |
| `PLAYWRIGHT_CHANNEL` | browser tests | Optional `chrome` to use installed Chrome |

Never put database credentials, JWT secrets, or private API keys in a `VITE_` variable. Vite variables become public browser code.

## Architecture

```mermaid
flowchart LR
  UI[React + Vite + Tailwind] --> Context[Context: session and bag]
  UI --> Proxy[Same-origin /api proxy]
  Proxy --> API[Express REST API]
  API --> Guard[JWT + RBAC + Zod]
  Guard --> Services[Commerce services]
  Services --> DB[(MongoDB replica set)]
  API --> DB
  CDN[HTTPS product images] --> UI
```

```
client/src/
  main.jsx          Routing, error boundary, lazy admin entry
  components.jsx    Shared navigation, cards, fields, loading and empty states
  catalog.jsx       Home, catalog, collections, product detail, wishlist
  commerce.jsx      Authentication, bag, checkout, profile, order tracking
  admin.jsx         Store management dashboard
  store.jsx         Context state and persistent shopping cart
  hooks.js          Request state and stale-response protection
  api.js            REST transport and currency presentation
  styles.css        Tailwind entry and responsive design system
server/src/
  app.js            HTTP middleware, REST endpoints, authorization, errors
  models.js         Schemas, relationships, indexes
  validation.js     Request contracts
  commerce.js       Transactional pricing, inventory, fulfillment
  seed.js           Non-destructive catalog and opt-in account seeding
  index.js          Startup and graceful shutdown
  promote-admin.js  Explicit, local administrator provisioning
server/test/        Real MongoDB integration tests
tests/             Playwright browser workflows
scripts/           Local demo and deployment configuration helper
docs/              Architecture, API, deployment, verification, screenshots
```

### Commerce invariants

Prices are integer USD cents. The server fetches current product prices and inventory, computes a percentage discount with integer rounding, and charges $8 shipping below $100 subtotal. No tax engine is included; these are demo prices, not a jurisdiction-specific tax calculation. Free shipping is based on the pre-discount subtotal.

Checkout reserves stock and writes the order in one MongoDB transaction. Conditional inventory updates and transaction retries prevent overselling. A unique `(user, requestKey)` index makes a retried checkout idempotent. Order items retain name, image, price, and quantity snapshots. Product deletion archives products so historical orders remain intact.

Fulfillment follows `Placed → Processing → Shipped → Delivered`. Admins can cancel Placed or Processing orders; cancellation restores inventory transactionally. Delivered and Cancelled are terminal states. COD revenue is counted only on delivered orders.

See [architecture and security](docs/ARCHITECTURE.md) and [REST API reference](docs/API.md).

## Commands and checks

```sh
npm test                    # Real MongoDB integration tests
npm run build               # Optimized production client build
npx playwright install chromium
npm run test:e2e             # Starts demo API and Vite automatically
npm run preview -w client   # Production preview (Vite proxies /api to the local server)
```

On Windows with Chrome installed, set `$env:PLAYWRIGHT_CHANNEL='chrome'` before browser tests to avoid a browser download. API tests need MongoDB and can use `MONGOMS_SYSTEM_BINARY`. Tests create isolated data and never use `MONGODB_URI` or your Atlas database.

CI runs tests, production build, and browser workflows. Screenshot files under `docs/` are generated by browser tests. Test traces may contain demo account and address data; they are ignored by Git.

## Deploy a portfolio demonstration

Use **Vercel for the frontend**, **Render for Express**, and **MongoDB Atlas for persistence**. Follow [the deployment guide](docs/DEPLOYMENT.md), including the same-origin rewrite needed for secure cookies. No provider resources are provisioned by cloning or building this repository.

## Scope and launch considerations

Online payment integration is optional and is not implemented; COD is the only displayed payment method. Image management accepts HTTPS URLs, not file uploads. Product images are illustrative Unsplash photographs and may not exactly depict the sample product names. There is no email delivery, password-reset email flow, tax service, carrier integration, refund processing, or real fulfillment. Tracking reflects administrator updates.

Admin list endpoints are capped at 500 records, customer order history at 100, and product reviews at 100. Add cursor pagination before a large catalog or long-lived deployment. Rate limiting uses a per-process store suited to one API instance; use a shared store before scaling. A real commerce launch also needs domain-specific policies, operational monitoring, backups, and payment/fulfillment integrations appropriate to the business.

### Verify the optimized bundle locally

Build first, then run the browser suite with `PLAYWRIGHT_PRODUCTION=true`. On PowerShell:

```powershell
npm run build
$env:PLAYWRIGHT_PRODUCTION = 'true'
npm run test:e2e
```

Stop an existing development server on port 5188 first, so Playwright starts the production preview. The test launcher excludes localhost from environment proxies before Playwright initializes.
