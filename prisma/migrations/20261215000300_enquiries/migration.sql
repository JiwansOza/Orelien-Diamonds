CREATE TYPE "EnquiryKind" AS ENUM ('BESPOKE', 'WHOLESALE', 'PRIVATE_LABEL');
CREATE TYPE "EnquiryStatus" AS ENUM ('NEW', 'IN_REVIEW', 'QUOTED', 'CLOSED');

CREATE TABLE "Enquiry" (
    "id" UUID NOT NULL,
    "reference" TEXT NOT NULL,
    "kind" "EnquiryKind" NOT NULL,
    "status" "EnquiryStatus" NOT NULL DEFAULT 'NEW',
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT,
    "country" TEXT,
    "category" TEXT NOT NULL,
    "quantity" INTEGER,
    "metal" TEXT,
    "diamond" TEXT,
    "budget" TEXT,
    "timeline" TEXT,
    "notes" TEXT NOT NULL,
    "consultation" BOOLEAN NOT NULL DEFAULT false,
    "referenceUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Enquiry_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Enquiry_trade_fields" CHECK (
      "kind" = 'BESPOKE' OR ("company" IS NOT NULL AND "country" IS NOT NULL AND "quantity" IS NOT NULL AND "quantity" > 0)
    )
);

CREATE UNIQUE INDEX "Enquiry_reference_key" ON "Enquiry"("reference");
CREATE INDEX "Enquiry_kind_status_createdAt_idx" ON "Enquiry"("kind", "status", "createdAt");
CREATE INDEX "Enquiry_createdAt_idx" ON "Enquiry"("createdAt");
