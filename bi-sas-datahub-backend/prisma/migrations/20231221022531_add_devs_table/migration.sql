-- CreateTable
CREATE TABLE "devs" (
    "pessoa_id" INTEGER NOT NULL,
    "pessoa_codigo" INTEGER,
    "usuario_id" INTEGER NOT NULL,
    "nome" TEXT,
    "cpf_cnpj" TEXT,
    "email" TEXT,
    "data_integracao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao_integracao" TIMESTAMP(3),

    CONSTRAINT "devs_pkey" PRIMARY KEY ("pessoa_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "devs_usuario_id_key" ON "devs"("usuario_id");
