# Verification record

Verified on **December 6, 2026**, on Windows with Node **22.15.0**, a real isolated MongoDB **7.0.14 replica set**, and Playwright Chromium **159**. These results describe the local application, not a deployed cloud service.

## Final checks

| Check | Result | Evidence |
| --- | --- | --- |
| `npm test` | **13 passed, 0 failed** | Real MongoDB integration/security suite, 32.1 seconds |
| `npm run build` | **Passed** | Vite production build; main JS 325.87 kB / 103.85 kB gzip, lazy admin JS 12.62 kB / 4.17 kB gzip |
| `PLAYWRIGHT_PRODUCTION=true npm run test:e2e` | **6 passed, 0 failed** | Browser workflows ran against the final retail production bundle, 41.5 seconds |
| `npm run format:check` | **Passed** | All source/config files matched Prettier formatting |
| `npm run validate:deployment` | **Passed** | Render Blueprint validated against the current official JSON schema |
| Dependency install audit | **0 vulnerabilities reported** | npm audit output after final dependency installation; this is not a penetration test |
| Catalog image check | **No broken images found** | Browser decoded product images on both catalog pages |
| Responsive visual inspection | **Completed** | Desktop and 390px mobile homepage screenshots inspected; mobile overflow assertions passed |

## API coverage

1. Search, price filter, sorting, pagination, malformed ID/query rejection.
2. Registration, duplicate email, invalid credentials, hidden passwords, HTTP-only cookie, role injection rejection.
3. Logged-out/admin/customer access checks, CSRF request-header enforcement, untrusted Origin rejection.
4. Persistent and idempotent wishlist operations.
5. Server-authoritative prices, discount/shipping calculation, invalid coupons, duplicate lines, insufficient stock.
6. Transactional checkout, order snapshots, inventory changes, idempotent retry, cross-customer order access denial.
7. Fulfillment state transitions, delivered-purchase review eligibility, review updates, rating and revenue aggregates.
8. Competing checkouts against one remaining item; exactly one succeeds. Cancellation restores inventory only once.
9. Product creation/edit/archive, referenced-category deletion rejection, coupon creation/deletion.
10. Profile/password updates, session revocation, disabled-account rejection, logout.
11. Actual authentication-rate-limit rejection, NoSQL-shaped input rejection, forged JWT rejection.
12. Category listing/edit/delete, coupon editing and expiry enforcement.

## Browser coverage

1. Desktop homepage loads eight featured products; mobile menu works; 390px homepage has no horizontal overflow; no uncaught page errors in this flow.
2. Sign-in → search → wishlist → detail → cart → HELLO10 → shipping → COD order → order history.
3. Admin sign-in → overview → product creation → category creation → promotion creation.
4. Admin fulfillment through Delivered → customer review → profile update → catalog price filter, sort, and pagination.
5. Guest cart survives reload; discount survives registration redirect; mobile checkout renders without horizontal overflow.
6. Featured outfit controls lead to matching product details; category tabs and collection cards filter fashion products; header search combines keyword and category.

Screenshots: [desktop home](home-desktop.png), [mobile home](home-mobile.png), [admin](admin-desktop.png), [orders](orders-desktop.png), [mobile checkout](checkout-mobile.png).

## Issues found and resolved

- Added the missing admin category-list endpoint.
- Prevented stale request data from being rendered under a newly selected admin tab.
- Fixed the successful-checkout navigation race caused by clearing the bag before the order confirmation route committed.
- Preserved checkout promotion state across authentication redirects.
- Added modal keyboard focus containment/Escape dismissal and resilient browser-storage handling.
- Moved the preview to dedicated port 5188 after discovering other projects on the default Vite ports.
- Applied localhost proxy exclusions before Playwright initializes, fixing environment-specific test-server detection.
- Corrected ambiguous browser-test locators; the final tests assert the intended controls and outcomes.

The initial sandboxed build failed with `spawn EPERM`; the build succeeded with the required process permissions. First-run test dependency downloads delayed verification. These were environment issues, not remaining application failures.

## Not verified / not implemented

- **Not deployed:** Vercel rewrite behavior, production-domain cookies, Render cold starts, Atlas access controls, provider-level validation, and live hosting have not been exercised. The Blueprint passed structural schema validation only.
- **COD only:** no online payment gateway, payment webhooks, refunds, tax engine, or shipping carrier integration.
- No email verification/password-reset delivery, operational monitoring service, backup automation, or actual order fulfillment.
- Image management uses HTTPS URLs and validated local asset paths; no upload/storage integration. Sample photos are illustrative, with local generated fashion portraits and external lifestyle photographs.
- Testing used Chromium, not Safari/Firefox or physical devices. No formal accessibility audit, load test, or independent security assessment was performed.
- Administrative lists are capped at 500, customer history at 100, and reviews at 100. Rate limiting is per-process. These are documented scaling limits.
- The test suite exercises representative workflows; passing it does not prove every possible interaction or production configuration correct.

No tests remain failing in the final runs. See [deployment guide](DEPLOYMENT.md) for the remaining environment-specific steps.

## Coral redesign verification — December 6, 2026

Replaced the muted editorial storefront with a coral promotional hero, pastel collection cards, category shortcuts, rounded product cards, and explicit Add to cart buttons. All customer-facing bag wording and bag icons now use cart terminology and cart icons. Mobile controls were enlarged and category shortcuts fit without horizontal scrolling.

- Production build passed after the final visual adjustments (main JS 317.96 kB / 101.66 kB gzip; CSS 45.30 kB / 10.76 kB gzip).
- All five production-browser workflows passed after the redesign, including checkout, promotions, registration, reviews, and admin management.
- Prettier format check passed. No customer-facing bag terminology remains in client source.
- Desktop and mobile screenshots updated; the temporary demo database was restarted to remove test-created records.
- Backend behavior and deployment limitations remain as documented above.
- Final direct browser check passed after mobile refinements: all five category shortcuts visible at 390px, no horizontal page overflow, and fresh desktop/mobile screenshots saved.


## Reference reconstruction — December 6, 2026

Rebuilt the homepage around the supplied Lulu Clothes screenshot: coral outer frame, compact navigation, gradient hero with red-jacket cutout, Premium Shades collection pills, seven category buttons, and four-column fashion cards. Mobile uses two-column cards and visible purchase controls. Cart terminology remains in place.

- Production build passed: main JS 317.05 kB (101.38 kB gzip), CSS 60.27 kB (13.68 kB gzip).
- All 13 API tests passed, including the new fashion filters, local asset validation, and STYLE25 server-calculated quote.
- All five production-browser workflows passed after the final schema and collection changes.
- Formatting passed. Desktop 1280px and mobile 390px screenshots captured; all seven category controls fit and no horizontal overflow was observed.
- Original source photographs were unavailable, so generated portraits recreate the styling. This is not a pixel-identical reproduction. Prompts and asset paths are recorded in ASSETS.md.
- Deployment and payment limitations above remain unchanged; no live deployment was performed during this redesign.

## Strict reference refinement — December 6, 2026

Completed three browser screenshot comparison passes at 1364 × 1841, plus tablet 768 × 1024 and mobile 390 × 844. See [visual review](VISUAL-REVIEW.md) for measured anchors, screenshots, changes per pass, and remaining artwork differences.

Final verification: production build passed; all 13 API integration tests passed; all five production-browser workflows passed (33.3 seconds); Prettier passed. All homepage images decoded and viewport overflow assertions passed at all three sizes. Backend and schema files were unchanged in this refinement. Final bundle: main JavaScript 317.87 kB / 101.77 kB gzip; CSS 62.55 kB / 14.07 kB gzip.

## Page border and surface polish — December 6, 2026

Replaced the thick, asymmetric open-bottom frame with a centered, continuous 1px border, rounded bottom corners, equal gutters, and a soft shadow. Unified interior dividers, form outlines, summary/order/admin panel borders, footer surfaces, and product badges. This intentionally supersedes the earlier asymmetric screenshot framing at the user's request.

Production build and formatting passed. Browser verification covered home, shop, cart, and login at 1364px, 768px, and 390px: all 12 checks passed for centered framing, 1px bottom borders, and no horizontal overflow. Desktop homepage and mobile catalog screenshots were visually inspected. Existing browser-test product fixtures were archived after verification. No backend code was changed; the full workflow suite was not rerun for this CSS-only refinement.

## Shoply editorial redesign — December 6, 2026

The user authorized a new visual direction and the Shoply name. Replaced the reference-copy design with ivory/olive editorial surfaces, serif headlines, a new hero, collection stories, category-filtered products, visible purchase controls, and matching commerce/account/admin styling. Removed the obsolete reference stylesheet and coral override block. Rebranded the fashion seed and existing local demo product records; API contracts and database schemas are preserved.

Final production build passed: main JavaScript 319.93 kB (101.80 kB gzip), CSS 49.83 kB (11.58 kB gzip). All 13 API tests passed; all five production-browser workflows passed in 35.6 seconds; formatting passed. All homepage images decoded at desktop/tablet/mobile sizes. Fifteen page/viewport checks passed for home, catalog, collections, cart, and login. Three visual review passes are documented in [DESIGN.md](DESIGN.md). Existing deployment/payment/fulfillment limitations remain unchanged.

## Retail reference adaptation — December 6, 2026

Kept the fashion catalog at the user's explicit request and adapted the latest electronics reference's layout to clothing: searchable header, category shortcuts, three selectable hero outfits, a live-price offer panel, collection cards, charcoal campaign, and rounded product cards. Shared account, checkout, catalog, and footer styling uses the new palette.

- Production build passed: main JS 325.87 kB (103.85 kB gzip), CSS 78.87 kB (16.97 kB gzip).
- All 13 API integration/security tests passed. All six production-browser workflows passed in 41.5 seconds.
- The new merchandising test initially used an overly strict label-text selector; changing it to the accessible combobox role fixed the test. The collection itself correctly loaded two denim products. No browser test remains failing.
- All 15 page/viewport checks passed for home, catalog, collections, cart, and login. Homepage images decoded at desktop 1440px, tablet 768px, and mobile 390px with no page overflow. Final screenshots are linked in DESIGN.md.
- Browser-created product fixtures were archived after verification; 16 active fashion products remain in the local demo. Existing user orders and accounts were preserved.
- No deployment, dependency, payment, or backend/schema changes were made. Hosting validation and dependency audit entries above remain from the earlier implementation, not a new cloud deployment or audit.
