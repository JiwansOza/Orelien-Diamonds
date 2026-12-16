# Orelien Diamonds

The private Next.js preview includes the approved Phase 1 homepage and the first Phase 2 catalogue pages. The earlier static Figma prototype is preserved in its own directory.

## Run locally

Use Node.js 22.12 or later and Docker Compose for the local database.

Copy `.env.example` to `.env` and set `ORELIEN_DB_PASSWORD` to a new local development password. Use the same password in `DATABASE_URL`, URL-encoded if it has reserved characters.

```bash
npm ci
docker compose up -d --wait postgres
npm run db:migrate
npm run db:seed
npm run dev -- --hostname 0.0.0.0 --port 3000
```

Open http://localhost:3000. The project uses local fonts and WebP images. The catalogue reads PostgreSQL at request time. Set up the database below before starting the development server.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

Playwright uses an existing server on port 3000 or starts one. Set `ORELIEN_CHROMIUM_PATH` to an installed Chromium executable when appropriate.

The prototype includes interactive collections, a searchable demo catalogue, a browser-local wishlist and preview locale preferences. Education, Bespoke and Customer Care have supporting pages. Prices, product names and imagery are demonstration content. No purchasing, enquiry transmission, user accounts or admin access is enabled.

## Phase 1 review results

ESLint, strict TypeScript and the optimized Next.js build passed. Eight Playwright tests passed in Chromium, covering layout at 1440, 1280, 1024, 768, 390 and 375 pixels, loaded imagery, menu interaction, keyboard tabs, search, wishlist persistence, currency preferences and supporting-page links.

The current Cloud workspace serves desktop and mobile screenshots at /review. The review remains private. WCAG conformance and Core Web Vitals have yet to be measured for launch.

## Phase 2 catalogue preview

Open /collections to browse the catalogue and filter by metal, diamond shape, total carat weight or demo price. Category links have their own routes. Product pages provide the concept photo and close-up, dependent configuration options, demo pricing, and applicable ring or jewellery sizes. Existing wishlist and currency preferences apply across the pages.

The collection and product layouts follow the shared Phase 1 style and the Figma page compositions. Photography and variant records remain demonstration data. Product details do not accept payment or check stock. Enlarged still images are available while product video is pending.

## Phase 2 bag and comparison

Configure a piece on its product page and add it to /bag. Pieces with the same product, variant and size share one line. The bag uses the preview currency for its demo subtotal and saves selections in the current browser. It has quantity and removal controls. Checkout and payments remain off.

Select two distinct pieces on collection or product pages to reveal Compare. The side panel compares the selected demo metal, diamond shape, total carat weight and price. Removing either selection hides Compare again.

## Phase 3 catalogue database

PostgreSQL runs in a named local Docker volume with its port bound to loopback. Prisma manages the schema, client generation and migrations. `npm run db:seed` populates the demo catalogue and creates missing inventory records. Running it again preserves existing product, variant and stock changes.

The storefront reads active products and variants from PostgreSQL. Availability is tracked by variant and size. Prices are stored in minor currency units. Out-of-stock sizes are shown on product pages. Adding a piece or increasing its quantity rechecks the requested total against PostgreSQL, and quantities that exceed stock are rejected.

The bag stays browser-local and does not reserve inventory. This phase contains no checkout, payments, inventory deduction or admin editing. The database contains demo pricing and stock. Run Playwright against a migrated, seeded development database.

## Phase 3 admin dashboard

The catalogue owner signs in at /admin/login. To enrol the first admin on a fresh database, apply migrations and run:

```bash
npm run admin:invite -- http://127.0.0.1:3000
```

Use the private HTTPS preview origin when inviting an owner to a Cloud preview. Open the printed one-time setup link to choose the admin password. The link expires after 24 hours and is consumed at setup. Once the owner account is set up, issuing another first-time invite is blocked.

Sign in to add and edit products, manage variants and update stock for each configured size. Images are selected from the existing catalogue library. New products start as drafts unless activated. An active product appears in Collections when it has an active variant. A new size starts at zero stock when it has no existing record. Stock and prices are demo data in the private preview.

The app uses a scoped HttpOnly session backed by PostgreSQL, server-side authorization for admin writes, and sign-in throttling. Checkout and payments stay off. Run the write-path admin test against a separate seeded database named `orelien_admin_verify_<suffix>`, with `DATABASE_URL` pointing to it and `ORELIEN_TEST_URL` pointing to its running app.

## Phase 3 enquiries

The forms at /bespoke, /wholesale and /private-label save validated briefs in PostgreSQL and return a reference number on the page. Bespoke clients can request a consultation. Trade enquiries capture company, country and estimated quantity. Any form can include an optional reference link.

The admin inbox at /admin/enquiries shows saved briefs and lets the owner filter by type or status and move each enquiry through New, In review, Quoted and Closed. Contact details and status writes require admin sign-in. A stale admin tab cannot overwrite a newer status.

Run enquiry submission and status-write tests against the same isolated verification database used for admin tests.

## Storefront without PostgreSQL

When `DATABASE_URL` is unset, the storefront uses the demo catalogue and stock values. Product browsing, the bag and comparison remain available. Admin access and enquiry submissions require PostgreSQL. To switch back, apply the Prisma migrations to the hosted database, set `DATABASE_URL` on the deployment, and redeploy.

## Approved business contact details

Set the optional `ORELIEN_CONTACT_EMAIL`, `ORELIEN_CONTACT_PHONE`, `ORELIEN_CONTACT_WHATSAPP` and `ORELIEN_CONTACT_ADDRESS` environment variables to publish verified channels on Bespoke and Customer Care. Use international format with a leading plus sign and no spaces for the telephone and WhatsApp numbers. The online enquiry form continues to use PostgreSQL. Approved Instagram and LinkedIn profile URLs can be set with `ORELIEN_INSTAGRAM_URL` and `ORELIEN_LINKEDIN_URL`.

## Product photos

Open a saved product in the admin dashboard and select **Manage photos**. Enter a description with each JPG, PNG or WebP upload. A product can have up to eight photos, with a limit of 8 MB per upload. Use **Replace photo** to keep a photo’s position, or use **Move up** and **Move down** to change the gallery order. The first photo is the storefront cover. The original library image stays in the gallery when the first photo is added.

Uploads are converted to WebP and stored in PostgreSQL with the gallery order. Draft product photos can be viewed through the admin dashboard. Photo changes are recorded in Activity.

## Admin activity history

The Activity tab at /admin/activity shows which administrator changed a product, variant, stock quantity or enquiry status. Open an entry to compare the previous and saved values or filter the list by activity type.

Activity entries are written in the same PostgreSQL transaction as the changes they describe. The history starts with changes saved after the activity migration. Enquiry entries identify the record by reference and store the status change.

## Hosted database and release setup

1. Configure the hosted PostgreSQL connection in the deployment environment as `DATABASE_URL`. Use the provider’s recommended pooled application URL with TLS. If migrations need a direct or session-pooler URL, set `DIRECT_DATABASE_URL` in the migration environment. Keep both values in secret settings. For Supabase, use the PostgreSQL connection settings under **Connect**. The Project URL and publishable API key are for the Data API. The app uses a server-side PostgreSQL URL. The migrations enable row-level security and keep the catalogue, enquiries and admin tables private to the server. Use the database owner connection or a server role with the required table access and RLS bypass. The supplied Supabase root CA is bundled for this project’s direct PostgreSQL host and session pooler. For a different project or a certificate rotation, set the full CA certificate as the server-only `DATABASE_SSL_CA`. The driver verifies the database hostname.
2. After taking a snapshot of any existing hosted database, run `npm run db:migrate` against the intended database. Run `npm run db:seed` only for an explicitly approved demo catalogue. Create the owner’s first admin account with the existing `npm run admin:invite` workflow for the target environment.
3. Check the database provider’s backup retention. For a logical export, use a compatible `pg_dump` with a direct or session-pooler connection and an encrypted backup destination. Verify restore into an isolated database before any live recovery.
4. Set `NEXT_PUBLIC_SITE_URL` to the approved HTTPS origin for canonical product URLs and the sitemap. Keep `ORELIEN_ALLOW_INDEXING` off until approved catalogue content and policies are ready. `ORELIEN_GOOGLE_SITE_VERIFICATION` accepts the Search Console HTML tag value. Submit the sitemap in Search Console after launch.
5. Set `ORELIEN_GA_MEASUREMENT_ID` only for the approved analytics property. Analytics loads after opt-in. The Privacy Choices page lets visitors change consent and clear their browser’s storefront data.
6. Verify the storefront, admin redirect, database connection, enquiry confirmation, category visibility and asset delivery on the target deployment.

The Currency Guide uses published ECB reference rates for indicative estimates. Admin-entered prices for GBP, INR and USD remain the display prices for each region. Shipping terms and destination rules need approved business inputs. The policies page contains preview disclosures and care guidance until approved terms are supplied.
