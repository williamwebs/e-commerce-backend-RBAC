/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `product_categories` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "product_categories" ADD COLUMN     "slug" TEXT NOT NULL DEFAULT 'slug';

-- CreateIndex
CREATE UNIQUE INDEX "product_categories_slug_key" ON "product_categories"("slug");
