-- CreateTable
CREATE TABLE "employees_cliente_mais" (
    "usuario_id" INTEGER NOT NULL,
    "pessoa_id" INTEGER,
    "pessoa_nome" TEXT,
    "cpf_cnpj" TEXT,
    "email" TEXT,
    "inativo" BOOLEAN,

    CONSTRAINT "employees_cliente_mais_pkey" PRIMARY KEY ("usuario_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "employees_cliente_mais_pessoa_id_key" ON "employees_cliente_mais"("pessoa_id");
