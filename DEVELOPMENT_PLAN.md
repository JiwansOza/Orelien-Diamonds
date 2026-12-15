# Development plan

1. **Foundation and visual review** — Home, responsive navigation, design tokens, sample photography, collection filters, wishlist, education and entry points. Review at 1440, 1280, 1024, 768, 390 and 375 pixels. Owner approval ends this phase.
2. **Storefront** — Implemented collections, six category routes and five product pages with demo configuration, photo views and shared wishlist. Search and wishlist links open product pages. The browser-local bag supports configured items and quantity changes. The comparison drawer opens when two distinct pieces are selected.
3. **Backend** — PostgreSQL and Prisma now power catalogue, variants and size-level demo inventory. Product pages and bag changes check availability. The owner login protects catalogue edits, size-level stock updates and the enquiry inbox. Bespoke, wholesale and private-label briefs are saved in PostgreSQL and their status can be updated by the owner. The admin activity history tracks catalogue, photo, variant, stock and enquiry status changes. The owner can upload, replace and reorder product photos from the dashboard. The first photo is used as the storefront cover.
4. **Commerce** — Confirm authentication, payment, international shipping, taxation and quotation rules before development. Preserve pending, cancelled and failed states and handle duplicate payment callbacks.
5. **Production readiness** — Approve content and integrations, expand testing, verify accessibility and performance, document rollout, rollback, backup and restore.
6. **Optional enhancements** — Evaluate virtual try-on after cost, feasibility and privacy review.

## Planned route architecture

- Collection and commerce — /collections, /collections/[category], /products/[slug], /diamonds, /search, /wishlist, /bag, /checkout, /order-confirmation.
- Brand and business — /about, /bespoke, /wholesale, /private-label, /manufacturing, /education, /contact and /faq.
- Private or policy — /account, /account/orders, /admin, /policies/shipping, /policies/returns, /policies/privacy and /policies/terms.

Phase 1 implements /, /education, /bespoke and /customer-care. Phase 2 adds /collections, /collections/[category], /products/[slug] and /bag.
