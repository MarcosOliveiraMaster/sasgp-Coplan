-- AlterTable
ALTER TABLE "services_info" ADD COLUMN     "data_atualizacao_integracao" TIMESTAMP(3),
ADD COLUMN     "data_integracao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
