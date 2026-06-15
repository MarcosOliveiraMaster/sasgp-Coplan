-- CreateTable
CREATE TABLE "services_info" (
    "id" INTEGER NOT NULL,
    "assunto_id" INTEGER,
    "nome_atendente" TEXT,
    "cpf_cnpj" TEXT,
    "atendente_email" TEXT,
    "data_atendimento" TIMESTAMP(3),
    "situacao_atendimento_id" INTEGER,
    "situacao_atendimento" TEXT,
    "tempo_atendimento" DOUBLE PRECISION,
    "cliente_id" INTEGER,

    CONSTRAINT "services_info_pkey" PRIMARY KEY ("id")
);
