/*
  Warnings:

  - A unique constraint covering the columns `[data,origem]` on the table `ligacao` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "ligacao_data_key";

-- AlterTable
ALTER TABLE "integration_error_logs" ALTER COLUMN "register_id" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "ligacao" ADD COLUMN     "id_api" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "ligacao_data_origem_key" ON "ligacao"("data", "origem");
