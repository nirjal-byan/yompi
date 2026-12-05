-- AlterTable
ALTER TABLE "Trek" ADD COLUMN     "mapFeatureId" TEXT;

-- AddForeignKey
ALTER TABLE "Trek" ADD CONSTRAINT "Trek_mapFeatureId_fkey" FOREIGN KEY ("mapFeatureId") REFERENCES "GeoFeature"("id") ON DELETE SET NULL ON UPDATE CASCADE;
