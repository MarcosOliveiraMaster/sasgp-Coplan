/*
  Warnings:

  - You are about to drop the column `usuario_vinculado` on the `services_info` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "services_info" DROP COLUMN "usuario_vinculado",
ADD COLUMN     "analise_por" INTEGER,
ADD COLUMN     "desenvolvimento_por" INTEGER,
ADD COLUMN     "vinculado_por" INTEGER;
