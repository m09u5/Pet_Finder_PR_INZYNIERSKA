ALTER TABLE "breeder_profiles" RENAME TO "breedings";
ALTER TABLE "breedings" RENAME COLUMN "userId" TO "ownerId";
ALTER TABLE "breedings" RENAME COLUMN "breedingName" TO "name";
ALTER TABLE "breedings" RENAME CONSTRAINT "breeder_profiles_pkey" TO "breedings_pkey";
ALTER TABLE "breedings" RENAME CONSTRAINT "breeder_profiles_userId_fkey" TO "breedings_ownerId_fkey";
ALTER INDEX "breeder_profiles_userId_key" RENAME TO "breedings_ownerId_key";
ALTER INDEX "breeder_profiles_verificationStatus_idx" RENAME TO "breedings_verificationStatus_idx";
ALTER INDEX "breeder_profiles_city_idx" RENAME TO "breedings_city_idx";

ALTER TABLE "images" ADD COLUMN "breedingId" TEXT;
UPDATE "images" SET "breedingId" = o."breederId" FROM "offers" o WHERE "images"."offerId" = o."id";
ALTER TABLE "images" DROP CONSTRAINT "images_offerId_fkey";
DROP INDEX "images_offerId_idx";
ALTER TABLE "images" DROP COLUMN "offerId";

ALTER TABLE "conversations" ADD COLUMN "breedingId" TEXT;
UPDATE "conversations" SET "breedingId" = o."breederId" FROM "offers" o WHERE "conversations"."offerId" = o."id";
ALTER TABLE "conversations" ALTER COLUMN "breedingId" SET NOT NULL;
ALTER TABLE "conversations" DROP CONSTRAINT "conversations_offerId_fkey";
DROP INDEX "conversations_offerId_customerId_key";
ALTER TABLE "conversations" DROP COLUMN "offerId";

CREATE TYPE "OfferStatus_new" AS ENUM ('AVAILABLE', 'RESERVED', 'SOLD', 'INACTIVE');
ALTER TABLE "animals" ADD COLUMN "offerStatus" "OfferStatus_new" NOT NULL DEFAULT 'AVAILABLE';
UPDATE "animals" SET "offerStatus" = CASE
    WHEN o."status" = 'INACTIVE' AND "animals"."status" = 'AVAILABLE' THEN 'INACTIVE'::"OfferStatus_new"
    ELSE "animals"."status"::text::"OfferStatus_new"
  END
  FROM "offers" o WHERE "animals"."offerId" = o."id";
ALTER TABLE "animals" DROP CONSTRAINT "animals_offerId_fkey";
DROP INDEX "animals_offerId_idx";
DROP INDEX "animals_status_idx";
ALTER TABLE "animals" DROP COLUMN "offerId", DROP COLUMN "status";
ALTER TABLE "animals" RENAME COLUMN "offerStatus" TO "status";

DROP TABLE "offers";
DROP TYPE "OfferStatus";
DROP TYPE "AnimalStatus";
ALTER TYPE "OfferStatus_new" RENAME TO "OfferStatus";

ALTER TABLE "animals" RENAME TO "offers";
ALTER TABLE "offers" RENAME COLUMN "breederId" TO "breedingId";
ALTER TABLE "offers" RENAME CONSTRAINT "animals_pkey" TO "offers_pkey";
ALTER TABLE "offers" RENAME CONSTRAINT "animals_breederId_fkey" TO "offers_breedingId_fkey";
ALTER INDEX "animals_breederId_idx" RENAME TO "offers_breedingId_idx";
ALTER INDEX "animals_species_breed_idx" RENAME TO "offers_species_breed_idx";
CREATE INDEX "offers_status_idx" ON "offers"("status");

ALTER TABLE "images" RENAME COLUMN "animalId" TO "offerId";
ALTER TABLE "images" RENAME CONSTRAINT "images_animalId_fkey" TO "images_offerId_fkey";
ALTER INDEX "images_animalId_idx" RENAME TO "images_offerId_idx";
CREATE INDEX "images_breedingId_idx" ON "images"("breedingId");
ALTER TABLE "images" ADD CONSTRAINT "images_breedingId_fkey"
  FOREIGN KEY ("breedingId") REFERENCES "breedings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "reservations" RENAME COLUMN "animalId" TO "offerId";
ALTER TABLE "reservations" RENAME CONSTRAINT "reservations_animalId_fkey" TO "reservations_offerId_fkey";
ALTER INDEX "reservations_animalId_idx" RENAME TO "reservations_offerId_idx";
ALTER INDEX "reservations_active_animal_unique" RENAME TO "reservations_active_offer_unique";

CREATE UNIQUE INDEX "conversations_breedingId_customerId_key" ON "conversations"("breedingId", "customerId");
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_breedingId_fkey"
  FOREIGN KEY ("breedingId") REFERENCES "breedings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
