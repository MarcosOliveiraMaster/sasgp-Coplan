/*
  Warnings:

  - You are about to drop the `CoplanClienteInfo` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "CoplanClienteInfo";

-- CreateTable
CREATE TABLE "coplan_cliente_info" (
    "id" INTEGER NOT NULL,
    "nome_cliente" TEXT,
    "sigla_cliente" TEXT,
    "data_integracao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao_integracao" TIMESTAMP(3),

    CONSTRAINT "coplan_cliente_info_pkey" PRIMARY KEY ("id")
);
