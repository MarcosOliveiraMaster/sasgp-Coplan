/*
  Warnings:

  - The primary key for the `services_info` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "services_info" DROP CONSTRAINT "services_info_pkey",
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "services_info_pkey" PRIMARY KEY ("id");
