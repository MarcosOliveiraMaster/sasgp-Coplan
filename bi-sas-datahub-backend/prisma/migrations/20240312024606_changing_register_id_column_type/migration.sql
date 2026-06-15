/*
  Warnings:

  - Changed the type of `register_id` on the `integration_error_logs` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "integration_error_logs" DROP COLUMN "register_id",
ADD COLUMN     "register_id" INTEGER NOT NULL;
