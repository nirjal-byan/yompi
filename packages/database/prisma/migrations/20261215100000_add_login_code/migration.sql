-- AlterTable
ALTER TABLE "LoginToken" ADD COLUMN     "codeHash" TEXT,
ADD COLUMN     "attempts" INTEGER NOT NULL DEFAULT 0;
