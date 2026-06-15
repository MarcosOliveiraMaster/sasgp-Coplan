/*
  Warnings:

  - You are about to drop the column `atendimentoID` on the `services_planning` table. All the data in the column will be lost.
  - Added the required column `atendimento_id` to the `services_planning` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "services_planning" DROP COLUMN "atendimentoID",
ADD COLUMN     "atendimento_id" INTEGER NOT NULL;
