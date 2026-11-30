-- DropForeignKey
ALTER TABLE "Condition" DROP CONSTRAINT "Condition_trekId_fkey";

-- AddForeignKey
ALTER TABLE "Condition" ADD CONSTRAINT "Condition_trekId_fkey" FOREIGN KEY ("trekId") REFERENCES "Trek"("id") ON DELETE CASCADE ON UPDATE CASCADE;
