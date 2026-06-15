/*
  Warnings:

  - The primary key for the `services_planning` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "services_planning" DROP CONSTRAINT "services_planning_pkey",
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "services_planning_pkey" PRIMARY KEY ("id");
