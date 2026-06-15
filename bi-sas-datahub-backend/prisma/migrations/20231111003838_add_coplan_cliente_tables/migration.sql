-- CreateTable
CREATE TABLE "CoplanClienteInfo" (
    "id" INTEGER NOT NULL,
    "nome_cliente" TEXT,
    "sigla_cliente" TEXT,
    "data_integracao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao_integracao" TIMESTAMP(3),

    CONSTRAINT "CoplanClienteInfo_pkey" PRIMARY KEY ("id")
);
