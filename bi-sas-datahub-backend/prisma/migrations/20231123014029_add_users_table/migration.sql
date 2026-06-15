-- CreateTable
CREATE TABLE "usuarios" (
    "pessoa_id" INTEGER NOT NULL,
    "nome_pessoa" TEXT,
    "cpf_cnpj" TEXT,
    "email" TEXT,
    "usuario_id" INTEGER NOT NULL,
    "login" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "data_mudanca_senha" TIMESTAMP(3) NOT NULL,
    "ativo" BOOLEAN NOT NULL,
    "permissoes" TEXT NOT NULL,
    "data_integracao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "data_atualizacao_integracao" TIMESTAMP(3),

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("pessoa_id")
);
