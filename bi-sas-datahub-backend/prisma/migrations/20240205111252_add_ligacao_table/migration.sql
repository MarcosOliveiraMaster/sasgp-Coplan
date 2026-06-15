-- AlterEnum
ALTER TYPE "integrations_process" ADD VALUE 'CALL_SYNC';

-- CreateTable
CREATE TABLE "ligacao" (
    "ligacao_id" TEXT NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "origem" TEXT NOT NULL,
    "destino" TEXT NOT NULL,
    "duracao" INTEGER NOT NULL,
    "tarifado" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "ligacao_pkey" PRIMARY KEY ("ligacao_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ligacao_data_key" ON "ligacao"("data");
