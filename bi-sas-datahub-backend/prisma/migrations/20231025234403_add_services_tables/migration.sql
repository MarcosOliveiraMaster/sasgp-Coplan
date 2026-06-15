-- CreateTable
CREATE TABLE "services" (
    "id" INTEGER NOT NULL,
    "source" TEXT,
    "ext_id" TEXT,
    "setor" TEXT,
    "setor_id" INTEGER,
    "agente" TEXT,
    "agente_id" INTEGER,
    "cliente" TEXT,
    "cliente_id" INTEGER,
    "tipo" TEXT,
    "data" TIMESTAMP(3),
    "situacao" TEXT,
    "data_fim" TIMESTAMP(3),
    "respondida" BOOLEAN,
    "nota" INTEGER,
    "duracao" INTEGER,
    "espera" INTEGER,
    "situacao_desc" TEXT,
    "created_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);
