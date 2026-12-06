# Shoply design system

Shoply keeps its fashion catalog while adopting the retail layout of the latest supplied reference: prominent search, category shortcuts, a main feature beside an offer, three collection cards, a dark campaign panel, and compact product cards. Electronics imagery and products are not used.

## Visual direction

- White page canvas, charcoal (`#252a28`), orange (`#f56313`), and a darker orange (`#c84b09`) for price and label text.
- Manrope headings and wordmark with DM Sans interface text. Consistent rounded cards and controls, quiet dividers, and no outer page border.
- Three manually selectable featured outfits. Their prices and product destinations come from the catalog API. No automatic carousel movement or fabricated countdown.
- Burgundy coat offer uses its actual catalog price and comparison price. Collection cards and category shortcuts link to database categories.
- Product cards expose price, discount, stock-aware Add to cart, wishlist, product details, and real review data when present.
- Desktop uses a four-column product grid. Tablet and mobile use two columns. Mobile collection cards scroll horizontally, and the main navigation opens from an explicit menu button.
- Forms, product details, account panels, checkout, and the footer share the charcoal/orange palette. Keyboard focus remains visible; reduced-motion settings disable transitions.

## Implementation

`client/src/retail.css` supplies the current visual layer over existing shared commerce and collection layouts. `client/src/site.js` defines the fashion departments used by navigation and homepage filtering. React routing, authentication, wishlist, server-side pricing, checkout, and admin APIs retain their contracts.

Promotional photography is illustrative demo merchandise. The existing generated fashion portraits are documented in [ASSETS.md](ASSETS.md). No electronics assets were added to the application.

## Visual review

Initial captures under `shoply-retail-1-*` were inspected at 1440px, 768px, and 390px. Refinements enlarged mobile purchase controls, unified form and account typography, removed the noninteractive currency dropdown affordance, and reduced footer padding. Final captures are linked below.

- [Desktop](shoply-retail-final-desktop.png)
- [Hero](shoply-retail-final-hero.png)
- [Tablet](shoply-retail-final-tablet.png)
- [Mobile](shoply-retail-final-mobile.png)

The capture scripts assert image decoding, eight featured products, and no horizontal page overflow. A separate check covers home, catalog, collections, cart, and login at three sizes. Browser tests cover featured outfit navigation, category filtering, collection cards, header search, and the existing purchase/account/admin workflows. See [VERIFICATION.md](VERIFICATION.md) for results and scope limits.
