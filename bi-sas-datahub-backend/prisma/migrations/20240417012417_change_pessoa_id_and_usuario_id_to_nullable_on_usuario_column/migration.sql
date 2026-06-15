/*
  Warnings:

  - The primary key for the `usuarios` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - A unique constraint covering the columns `[pessoa_id]` on the table `usuarios` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "usuarios" DROP CONSTRAINT "usuarios_pkey",
ALTER COLUMN "pessoa_id" DROP NOT NULL,
ALTER COLUMN "usuario_id" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_pessoa_id_key" ON "usuarios"("pessoa_id");
