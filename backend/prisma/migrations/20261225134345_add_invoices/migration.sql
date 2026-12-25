-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "invoice_no" SERIAL NOT NULL,
ADD COLUMN     "service" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "payments_invoice_no_key" ON "payments"("invoice_no");

