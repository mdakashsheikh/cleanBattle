-- AlterTable
ALTER TABLE "customer_infos" ADD COLUMN     "building" TEXT,
ADD COLUMN     "contact_dates" TEXT,
ADD COLUMN     "lead_status" TEXT,
ADD COLUMN     "quoted_price" DECIMAL(12,2),
ADD COLUMN     "source" TEXT,
ADD COLUMN     "tank" TEXT;
