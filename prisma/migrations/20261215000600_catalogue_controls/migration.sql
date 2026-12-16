CREATE TABLE "CatalogueCategory" (
  "id" TEXT PRIMARY KEY,
  "slug" TEXT NOT NULL UNIQUE,
  "label" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "displayOrder" INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO "CatalogueCategory" ("id", "slug", "label", "title", "description", "displayOrder") VALUES
('earrings', 'earrings', 'Earrings', 'Diamond earrings', 'Explore lab-grown diamond earrings for everyday wear.', 0),
('engagement', 'engagement-rings', 'Engagement Rings', 'Engagement rings', 'Explore solitaire concepts for a lab-grown diamond engagement ring.', 1),
('bands', 'wedding-bands', 'Wedding Bands', 'Wedding bands', 'Explore polished gold and lab-grown diamond band concepts.', 2),
('necklaces', 'necklaces', 'Necklaces & pendants', 'Necklaces & pendants', 'Explore fine chains and lab-grown diamond pendants.', 3),
('bracelets', 'bracelets', 'Bracelets', 'Diamond bracelets', 'Explore lab-grown diamond bracelet concepts in different gold finishes.', 4);

ALTER TABLE "Product" ALTER COLUMN "category" TYPE TEXT USING "category"::text;
ALTER TABLE "Product" ADD CONSTRAINT "Product_category_fkey"
  FOREIGN KEY ("category") REFERENCES "CatalogueCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Product_category_idx" ON "Product"("category");

ALTER TABLE "Product" ADD COLUMN "archivedAt" TIMESTAMP(3),
  ADD COLUMN "seoTitle" TEXT,
  ADD COLUMN "seoDescription" TEXT;

ALTER TABLE "ProductVariant"
  ADD COLUMN "stoneCount" INTEGER,
  ADD COLUMN "measurements" TEXT,
  ADD COLUMN "grade" TEXT,
  ADD COLUMN "gradingReportUrl" TEXT,
  ADD COLUMN "leadTime" TEXT,
  ADD COLUMN "madeToOrder" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "StorefrontContent" (
  "id" TEXT PRIMARY KEY,
  "homepageIntro" TEXT,
  "homepageTitle" TEXT,
  "homepageDescription" TEXT,
  "collectionNote" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TYPE "AdminAuditKind" ADD VALUE 'PRODUCT_AVAILABILITY_UPDATED';
ALTER TYPE "AdminAuditKind" ADD VALUE 'CATEGORY_UPDATED';
ALTER TYPE "AdminAuditKind" ADD VALUE 'STOREFRONT_CONTENT_UPDATED';
DROP TYPE "ProductCategory";
