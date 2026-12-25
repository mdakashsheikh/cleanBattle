-- CreateTable
CREATE TABLE "follow_up_reads" (
    "customer_id" UUID NOT NULL,
    "day" DATE NOT NULL,

    CONSTRAINT "follow_up_reads_pkey" PRIMARY KEY ("customer_id","day")
);

-- AddForeignKey
ALTER TABLE "follow_up_reads" ADD CONSTRAINT "follow_up_reads_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customer_infos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

