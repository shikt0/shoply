# Shoply design system

Shoply is now an independent editorial fashion storefront. The user authorized replacing the earlier reference recreation completely; the coral page frame, fashion capsules, and old typography are retired.

## Visual direction

- Warm ivory paper (`#faf9f6`), dark ink (`#292d28`), and restrained olive (`#424b3d`).
- Georgia display typography with italic accents, paired with DM Sans for interface text and a Manrope Shoply wordmark.
- Borderless page shell, quiet 1px dividers, rectangular controls, generous spacing, and neutral photographic backgrounds.
- Split editorial hero featuring the midnight dress; the caption links to the actual product record.
- Three collection stories linked to database categories, an eight-product selection with category filters, and a journal feature.
- Product information sits beneath photography. Save and add-to-cart controls remain visible and operable on touchscreens and with keyboard input.
- At narrow widths the hero stacks, product cards use two columns, and collection stories use a native horizontally scrollable row with scroll snapping. All collections also have a dedicated browsable page.

## Implementation

`client/src/shoply.css` is the active visual system layered over shared commerce/layout styles. The unused reference stylesheet and obsolete coral override block were removed. React routing, session state, wishlist, pricing, inventory validation, checkout, and order/admin APIs retain their existing contracts.

The UI, document title, footer, journal, seed branding, and existing fashion demo product brands now use Shoply. Legacy product-detail brand labels are normalized for compatibility with older persistent demo databases.

## Visual review

Three homepage browser captures are retained under `docs/shoply-1-*`, `docs/shoply-2-*`, and `docs/shoply-final-*`. Refinements included removing a Tailwind `overline` decoration collision, correcting mobile sentence spacing, compacting collection browsing, preserving tablet portrait proportions, fixing photographic shoe-card crops, and removing old coral form styles.

Final homepage captures cover desktop 1440px, tablet 768px, and mobile 390px. Additional page checks cover home, catalog, collections, cart, and login at three sizes. Image decoding and horizontal page-overflow checks are automated by the capture scripts. Screenshots were visually inspected, including the login, checkout, collections, and admin views.

- [Desktop](shoply-final-desktop.png)
- [Hero](shoply-final-hero.png)
- [Mobile](shoply-final-mobile.png)
- [Tablet](shoply-final-tablet.png)

Existing fashion portraits are generated illustrative merchandise; see ASSETS.md. No new image-generation calls were needed for this redesign. Deployment, online payments, and real fulfillment remain outside the verified local demo.
