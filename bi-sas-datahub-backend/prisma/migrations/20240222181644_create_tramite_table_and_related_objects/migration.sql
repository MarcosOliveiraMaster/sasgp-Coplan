-- CreateEnum
CREATE TYPE "TramiteAcao" AS ENUM ('CRIADO', 'VINCULADO', 'REJEITADO', 'APROVACAO', 'APROVADO', 'NAO_APROVADO', 'CANCELADO', 'CONCLUIDO', 'AVALIADO', 'DEVOLVIDO', 'DESENVOLVIMENTO', 'MENSAGEM', 'ENTREGUE', 'TESTE', 'TESTANDO', 'TESTADO', 'VISUALIZADO', 'PLANEJAR', 'DES_INICIADO', 'DES_FINALIZADO', 'DES_PARALIZADO', 'ENTREGAR', 'DEVOLVER_DEV', 'ANALISANDO', 'RESPOSTA', 'DEVOLVIDO_PROD', 'DEVOLVER_ANALISE');

-- AlterEnum
ALTER TYPE "integrations_process" ADD VALUE 'TRAMITE_SYNC';

-- CreateTable
CREATE TABLE "tramite" (
    "id" INTEGER NOT NULL,
    "service_info_id" INTEGER NOT NULL,
    "mensagem" TEXT,
    "tramite_acao_codigo" INTEGER NOT NULL,
    "tramite_acao" "TramiteAcao" NOT NULL,
    "data_tramite" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tramite_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "tramite" ADD CONSTRAINT "tramite_service_info_id_fkey" FOREIGN KEY ("service_info_id") REFERENCES "services_info"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
