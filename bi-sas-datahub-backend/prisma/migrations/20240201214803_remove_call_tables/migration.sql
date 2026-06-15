/*
  Warnings:

  - You are about to drop the `fila` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ligacao` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ramal` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "ligacao" DROP CONSTRAINT "ligacao_fila_id_fkey";

-- DropForeignKey
ALTER TABLE "ramal" DROP CONSTRAINT "ramal_fila_id_fkey";

-- DropTable
DROP TABLE "fila";

-- DropTable
DROP TABLE "ligacao";

-- DropTable
DROP TABLE "ramal";
