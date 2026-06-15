/*
  Warnings:

  - You are about to drop the `dev_atendimento_id` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "dev_atendimento_id";

-- CreateTable
CREATE TABLE "dev_atendimento_info" (
    "planejamento_id" INTEGER NOT NULL,
    "atendimento_id" INTEGER,
    "usuario_id" INTEGER,
    "nome_pessoa" TEXT,
    "data_inicio_planejamento" TIMESTAMP(3),
    "tempo_planejamento" TEXT,
    "carga_horaria_planejada" DOUBLE PRECISION,
    "data_fim_planejamento" TIMESTAMP(3),

    CONSTRAINT "dev_atendimento_info_pkey" PRIMARY KEY ("planejamento_id")
);
