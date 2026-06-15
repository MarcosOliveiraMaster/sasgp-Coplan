-- CreateTable
CREATE TABLE "dev_atendimento_id" (
    "planejamento_id" INTEGER NOT NULL,
    "atendimento_id" INTEGER,
    "usuario_id" INTEGER,
    "nome_pessoa" TEXT,
    "data_inicio_planejamento" TIMESTAMP(3),
    "tempo_planejamento" DOUBLE PRECISION,
    "carga_horaria_planejada" DOUBLE PRECISION,
    "data_fim_planejamento" TIMESTAMP(3),

    CONSTRAINT "dev_atendimento_id_pkey" PRIMARY KEY ("planejamento_id")
);
