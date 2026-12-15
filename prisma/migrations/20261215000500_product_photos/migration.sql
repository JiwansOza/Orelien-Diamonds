ALTER TYPE "AdminAuditKind" ADD VALUE 'PRODUCT_PHOTOS_UPDATED';

CREATE TABLE "ProductPhoto" (
    "id" UUID NOT NULL,
    "productId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "alt" TEXT NOT NULL,
    "libraryPath" TEXT,
    "content" BYTEA,
    CONSTRAINT "ProductPhoto_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProductPhoto_source_check" CHECK (num_nonnulls("libraryPath", "content") = 1)
);

CREATE INDEX "ProductPhoto_productId_position_idx" ON "ProductPhoto"("productId", "position");

ALTER TABLE "ProductPhoto" ADD CONSTRAINT "ProductPhoto_productId_fkey"
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
