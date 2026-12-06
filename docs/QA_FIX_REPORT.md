# Shoply ? QA fix verification

Date: 6 December 2026

## Outcome

All four confirmed defects and four follow-up issues from the earlier QA report were addressed in the local working tree. All 24 automated tests passed: 13 backend integration tests, 6 original browser tests, and 5 new browser regression tests.

## Fixes and verification

| ID | Change | Verification |
| --- | --- | --- |
| BUG-001 | Cart selector uses current stock, with unavailable-item messaging and server validation. | Regression passed |
| BUG-002 | Applied coupon persists with cart and clears when cart is empty. | Reload and removal regression passed |
| BUG-003 | Add-to-cart warns when available quantity limit is reached. | Regression passed |
| BUG-004 | Invalid/missing product IDs show product-not-found and a return-to-shop link. | Both malformed and missing ID tests passed |
| Follow-up 1 | Pending checkout ID persists per user/cart signature; completed orders are recovered after interruption. | Simulated lost POST response and reload recovered exactly one order |
| Follow-up 2 | Maximum 50 distinct products enforced during additions. | 51st-item regression passed |
| Follow-up 3 | Route-specific page titles. | Regression passed |
| Follow-up 4 | Corrected login and affected empty-page H1 headings; retained CSS styling. | Regression and responsive smoke checks passed |

## Test results

- Backend integration: 13/13 passed.
- Original browser suite: 6/6 passed.
- New regression suite: 5/5 passed.
- Total: 24/24 passed.
- Production build: passed.
- Formatting check: passed.
- Responsive smoke checks: 24/24 combinations across 320, 390, 768 and 1280 pixels; no horizontal overflow, JavaScript page errors or completed broken images in these checks. Each tested page had one H1.
- Local frontend: HTTP 200 at http://127.0.0.1:5188/.
- Local API: healthy at http://127.0.0.1:4000/api/health.

## Files and scope

Updated client/src/api.js, hooks.js, store.jsx, commerce.jsx, catalog.jsx, components.jsx, main.jsx, styles.css, shoply.css and retail.css. Added tests/qa-regressions.spec.js. The affected pre-edit files were backed up to the Windows temporary directory shoply-before-qa-fixes-ZQ1eSk. Existing uncommitted work was preserved. Browser regression tests ran with an isolated seeded MongoDB instance and temporary screenshots, not the existing demo database.

Changes are local and have not been committed or pushed. The recovery test covers a lost checkout response followed by refresh with the same cart and user; it is not proof of exactly-once behavior across all possible browser/storage failures or concurrent tabs. This is a scoped regression verification, not a complete security or accessibility audit.
