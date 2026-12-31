-- AlterTable: rincian tagihan (harga dasar, PPN, diskon, catatan)
ALTER TABLE "invoices" ADD COLUMN "base_amount" DECIMAL(10,2) NOT NULL DEFAULT 0;
ALTER TABLE "invoices" ADD COLUMN "tax_amount" DECIMAL(10,2) NOT NULL DEFAULT 0;
ALTER TABLE "invoices" ADD COLUMN "discount_amount" DECIMAL(10,2) NOT NULL DEFAULT 0;
ALTER TABLE "invoices" ADD COLUMN "notes" VARCHAR(255);

-- Backfill: tagihan lama belum punya rincian → harga dasar = nominal tagihan
UPDATE "invoices" SET "base_amount" = "amount" WHERE "base_amount" = 0;

-- CreateTable: pengaturan aplikasi (key-value)
CREATE TABLE "settings" (
    "key" VARCHAR(100) NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("key")
);
