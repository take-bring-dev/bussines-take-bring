-- AlterTable
ALTER TABLE "carrier_individual_profiles" ADD COLUMN "refrigerated" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "vehicles" ADD COLUMN "refrigerated" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "loads" ADD COLUMN "hazardous_description" TEXT;
ALTER TABLE "loads" ADD COLUMN "forklift_required" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "loads" ADD COLUMN "temperature_mode" TEXT NOT NULL DEFAULT 'AMBIENT';
ALTER TABLE "loads" ADD COLUMN "refrigerated" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "loads" ADD COLUMN "temperature_report_required" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "loads" ADD COLUMN "delivery_temp_c" DOUBLE PRECISION;
ALTER TABLE "loads" ADD COLUMN "temperature_logs" TEXT;
ALTER TABLE "loads" ADD COLUMN "temperature_report_file_name" TEXT;
ALTER TABLE "loads" ADD COLUMN "temperature_report_mime" TEXT;
ALTER TABLE "loads" ADD COLUMN "temperature_report_bytes" BYTEA;
ALTER TABLE "loads" ADD COLUMN "temperature_report_at" TIMESTAMP(3);
ALTER TABLE "loads" ADD COLUMN "temperature_report_by_id" TEXT;
