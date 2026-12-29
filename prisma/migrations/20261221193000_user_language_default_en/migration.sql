-- English is the product default. The previous default "de" was unused
-- (no language picker existed), so existing accounts start on English.
ALTER TABLE "users" ALTER COLUMN "language" SET DEFAULT 'en';
UPDATE "users"
SET "language" = 'en'
WHERE "language" IS NULL
   OR "language" NOT IN ('en', 'de', 'ro')
   OR "language" = 'de';
