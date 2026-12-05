# Reference fidelity review — December 6, 2026

The supplied 303 × 409 screenshot was treated as the composition specification. Browser comparisons use 1364 × 1841 (approximately 4.5×) so the screenshot aspect ratio is preserved. Full-page captures are also retained. Measurements are approximate because the reference is a small raster capture.

| Anchor | Reference at 4.5× | Final browser |
| --- | ---: | ---: |
| White frame left | 31.5px | 31.4px |
| Hero lower edge | 702px | 702px |
| Product grid left | 117px | 117.9px |
| Product grid top | 1242px | 1241.8px |
| First product card width | about 243px | 243.2px |

## Three inspected passes

1. [Baseline comparison](pass-1-comparison.png): frame was centered too far right, garment emojis differed from the reference palette, capsule labels wrapped, and card badges were missing.
2. [Second comparison](pass-2-comparison.png): corrected frame and hero geometry, replaced platform-dependent emoji with custom pastel garment SVGs, added discounts calculated from real product prices, corrected capsule pills, and inset model photography. Inspection identified hero controls too high, category distribution too narrow, and a cropped tablet portrait.
3. [Final comparison](pass-3-comparison.png): aligned headline and CTA baselines, avatar row, membership link, model height, category spacing, and product-grid start. Changed tablet portrait fit to preserve hair; touch devices expose purchase controls without requiring hover.

Each pass captured desktop, tablet (768 × 1024), and mobile (390 × 844), decoded all homepage images successfully, and asserted no horizontal overflow. Final desktop, tablet, and mobile captures were visually inspected. The desktop four-column reference composition remains intact; mobile uses readable two-column cards.

## Fidelity limits

Original photographs, exact logo artwork, and original font files were not provided. Existing locally generated fashion portraits remain the closest available equivalents; garment icons are custom vector recreations. Product names, prices, ratings, and discounts reflect the existing API records rather than invented screenshot data. The existing footer and shop link remain below the portion visible in the supplied screenshot. No backend APIs, database schemas, authentication, or checkout logic were changed in this refinement.

Reproduce the capture with `node scripts/visual-passes.js 3` while the demo API and production preview are running at port 5188. See VERIFICATION.md for functional checks and remaining deployment limitations.
