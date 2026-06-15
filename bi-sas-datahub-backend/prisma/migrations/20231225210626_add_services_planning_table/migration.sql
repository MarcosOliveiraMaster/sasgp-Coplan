-- CreateTable
CREATE TABLE "services_planning" (
    "id" INTEGER NOT NULL,
    "atendimentoID" INTEGER NOT NULL,
    "dev_id" INTEGER,
    "data_planejamento" TIMESTAMP(3),
    "tempo_planejamento" DOUBLE PRECISION,
    "situacao_planejamento" INTEGER,
    "data_inicio_planejamento" TIMESTAMP(3),
    "data_integracao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao_integracao" TIMESTAMP(3),

    CONSTRAINT "services_planning_pkey" PRIMARY KEY ("id")
);
