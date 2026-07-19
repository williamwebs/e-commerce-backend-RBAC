/*
  Warnings:

  - You are about to drop the column `rovokedAt` on the `sessions` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "sessions" DROP COLUMN "rovokedAt",
ADD COLUMN     "revokedAt" TIMESTAMP(3);
