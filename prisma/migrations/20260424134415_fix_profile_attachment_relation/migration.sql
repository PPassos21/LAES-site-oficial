/*
  Warnings:

  - You are about to drop the column `profile_id` on the `attachments` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[attachmentId]` on the table `profiles` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `attachmentId` to the `profiles` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "attachments" DROP CONSTRAINT "attachments_profile_id_fkey";

-- AlterTable
ALTER TABLE "attachments" DROP COLUMN "profile_id";

-- AlterTable
ALTER TABLE "profiles" ADD COLUMN     "attachmentId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "profiles_attachmentId_key" ON "profiles"("attachmentId");

-- AddForeignKey
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_attachmentId_fkey" FOREIGN KEY ("attachmentId") REFERENCES "attachments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
