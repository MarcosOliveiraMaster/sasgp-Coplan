/*
  Warnings:

  - The `tp_acidentetransito` column on the `employees_absences_info` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "employees_absences_info" DROP COLUMN "tp_acidentetransito",
ADD COLUMN     "tp_acidentetransito" INTEGER;
