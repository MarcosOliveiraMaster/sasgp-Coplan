-- CreateTable
CREATE TABLE "fila" (
    "fila_id" TEXT NOT NULL,
    "fila_id_api" TEXT NOT NULL,
    "nome_fila" TEXT NOT NULL,

    CONSTRAINT "fila_pkey" PRIMARY KEY ("fila_id")
);

-- CreateTable
CREATE TABLE "ramal" (
    "ramal_id" TEXT NOT NULL,
    "ramal_id_api" TEXT NOT NULL,
    "numero_preferencial" TEXT,
    "externo" BOOLEAN NOT NULL,
    "supevisor" BOOLEAN NOT NULL,
    "numero_ramal" TEXT NOT NULL,
    "protocolo" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "fila_id" TEXT,
    "nome_ligacao" TEXT NOT NULL,
    "usuario_id" INTEGER,
    "email" TEXT NOT NULL,

    CONSTRAINT "ramal_pkey" PRIMARY KEY ("ramal_id")
);

-- CreateTable
CREATE TABLE "ligacao" (
    "ligacao_id" TEXT NOT NULL,
    "ligacao_id_api" TEXT NOT NULL,
    "origem" TEXT NOT NULL,
    "destino" TEXT NOT NULL,
    "numero_origem" TEXT NOT NULL,
    "atendido" BOOLEAN NOT NULL,
    "duracao" INTEGER NOT NULL,
    "duracao_com_custo" INTEGER NOT NULL,
    "duracao_toque" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "acao" TEXT NOT NULL,
    "situacao" TEXT NOT NULL,
    "provedor" TEXT NOT NULL,
    "numero_protocolo" TEXT NOT NULL,
    "dono" TEXT NOT NULL,
    "callcenter_dono" TEXT NOT NULL,
    "chamada_externa" BOOLEAN NOT NULL,
    "nome_origem" TEXT NOT NULL,
    "nome_destino" TEXT NOT NULL,
    "arquivado" BOOLEAN NOT NULL,
    "custo_chamada" DOUBLE PRECISION NOT NULL,
    "deletado" BOOLEAN NOT NULL,
    "fila_id" TEXT NOT NULL,
    "tempo_de_espera" INTEGER NOT NULL,
    "causa_desligamento" TEXT NOT NULL,
    "fonte_desligamento" TEXT NOT NULL,

    CONSTRAINT "ligacao_pkey" PRIMARY KEY ("ligacao_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "fila_fila_id_api_key" ON "fila"("fila_id_api");

-- CreateIndex
CREATE UNIQUE INDEX "ramal_ramal_id_api_key" ON "ramal"("ramal_id_api");

-- CreateIndex
CREATE UNIQUE INDEX "ramal_numero_ramal_key" ON "ramal"("numero_ramal");

-- CreateIndex
CREATE UNIQUE INDEX "ligacao_ligacao_id_api_key" ON "ligacao"("ligacao_id_api");

-- AddForeignKey
ALTER TABLE "ramal" ADD CONSTRAINT "ramal_fila_id_fkey" FOREIGN KEY ("fila_id") REFERENCES "fila"("fila_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligacao" ADD CONSTRAINT "ligacao_fila_id_fkey" FOREIGN KEY ("fila_id") REFERENCES "fila"("fila_id") ON DELETE RESTRICT ON UPDATE CASCADE;
