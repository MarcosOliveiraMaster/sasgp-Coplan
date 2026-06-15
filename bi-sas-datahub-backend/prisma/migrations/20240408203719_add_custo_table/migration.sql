-- CreateEnum
CREATE TYPE "CustoTipo" AS ENUM ('PREVISTO', 'REALIZADO');

-- CreateEnum
CREATE TYPE "CustoCategoria" AS ENUM ('VIAGEM', 'FOLHA', 'DEMAIS');

-- CreateTable
CREATE TABLE "custo" (
    "id" SERIAL NOT NULL,
    "mes" TEXT NOT NULL,
    "tipo" "CustoTipo" NOT NULL,
    "categoria" "CustoCategoria" NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "custo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "custo_mes_tipo_categoria_key" ON "custo"("mes", "tipo", "categoria");
