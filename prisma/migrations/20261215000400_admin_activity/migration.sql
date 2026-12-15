CREATE TYPE "AdminAuditKind" AS ENUM (
  'PRODUCT_CREATED', 'PRODUCT_UPDATED', 'VARIANT_CREATED', 'VARIANT_UPDATED',
  'STOCK_UPDATED', 'ENQUIRY_STATUS_UPDATED'
);

CREATE TABLE "AdminAuditEvent" (
  "id" TEXT NOT NULL,
  "administratorId" TEXT NOT NULL,
  "kind" "AdminAuditKind" NOT NULL,
  "entityId" TEXT NOT NULL,
  "productId" TEXT,
  "label" TEXT NOT NULL,
  "changes" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdminAuditEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AdminAuditEvent_createdAt_id_idx" ON "AdminAuditEvent"("createdAt", "id");
CREATE INDEX "AdminAuditEvent_kind_createdAt_id_idx" ON "AdminAuditEvent"("kind", "createdAt", "id");
