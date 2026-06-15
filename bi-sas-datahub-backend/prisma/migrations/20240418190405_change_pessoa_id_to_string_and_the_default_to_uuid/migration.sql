/*
  Warnings:

  - Made the column `pessoa_id` on table `usuarios` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "usuarios_pessoa_id_key";

-- AlterTable
ALTER TABLE "usuarios" ALTER COLUMN "pessoa_id" SET NOT NULL,
ALTER COLUMN "pessoa_id" SET DATA TYPE TEXT,
ADD CONSTRAINT "usuarios_pkey" PRIMARY KEY ("pessoa_id");
