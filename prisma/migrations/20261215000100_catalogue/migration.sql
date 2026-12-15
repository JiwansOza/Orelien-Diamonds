-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('earrings', 'engagement', 'bands', 'necklaces', 'bracelets');

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "ProductCategory" NOT NULL,
    "group" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "bespokeConcept" BOOLEAN NOT NULL DEFAULT false,
    "sizeLabel" TEXT,
    "sizeNote" TEXT,
    "sizeOptions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "active" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "metal" TEXT NOT NULL,
    "shape" TEXT NOT NULL,
    "caratPoints" INTEGER NOT NULL,
    "priceInrMinor" INTEGER NOT NULL,
    "priceUsdMinor" INTEGER NOT NULL,
    "priceGbpMinor" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VariantInventory" (
    "variantId" TEXT NOT NULL,
    "size" TEXT NOT NULL DEFAULT '',
    "quantity" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "VariantInventory_pkey" PRIMARY KEY ("variantId","size")
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE INDEX "Product_active_displayOrder_idx" ON "Product"("active", "displayOrder");

-- CreateIndex
CREATE INDEX "ProductVariant_productId_active_displayOrder_idx" ON "ProductVariant"("productId", "active", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_productId_metal_shape_caratPoints_key" ON "ProductVariant"("productId", "metal", "shape", "caratPoints");

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VariantInventory" ADD CONSTRAINT "VariantInventory_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Enforce valid catalogue amounts in PostgreSQL as well as in the application.
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_positive_carat" CHECK ("caratPoints" > 0);
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_nonnegative_prices"
  CHECK ("priceInrMinor" >= 0 AND "priceUsdMinor" >= 0 AND "priceGbpMinor" >= 0);
ALTER TABLE "VariantInventory" ADD CONSTRAINT "VariantInventory_nonnegative_quantity" CHECK ("quantity" >= 0);
