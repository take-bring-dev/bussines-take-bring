-- AlterTable
ALTER TABLE "drivers" ADD COLUMN IF NOT EXISTS "traccar_configured_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "carrier_individual_profiles" ADD COLUMN IF NOT EXISTS "tracking_enabled" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "carrier_individual_profiles" ADD COLUMN IF NOT EXISTS "ingest_token" TEXT;
ALTER TABLE "carrier_individual_profiles" ADD COLUMN IF NOT EXISTS "ingest_token_at" TIMESTAMP(3);
ALTER TABLE "carrier_individual_profiles" ADD COLUMN IF NOT EXISTS "traccar_configured_at" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "carrier_individual_profiles_ingest_token_key" ON "carrier_individual_profiles"("ingest_token");

-- Drivers who already sent a Traccar point keep dashboard access.
UPDATE "drivers" AS d
SET "traccar_configured_at" = l."recorded_at"
FROM "driver_location_latest" AS l
WHERE d."user_id" = l."user_id"
  AND d."traccar_configured_at" IS NULL
  AND l."source" IN ('traccar', 'traccar-ingest');
