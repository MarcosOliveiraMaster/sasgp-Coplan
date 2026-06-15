/*
  Warnings:

  - Added the required column `status` to the `integration_log` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "integrations_status" AS ENUM ('SUCCESS', 'ERROR');

-- AlterTable
ALTER TABLE "integration_log" ADD COLUMN     "status" "integrations_status" NOT NULL;
