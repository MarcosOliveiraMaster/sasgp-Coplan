-- CreateTable
CREATE TABLE "products" (
    "id" INTEGER NOT NULL,
    "nome" TEXT NOT NULL,
    "chave" TEXT,
    "index" INTEGER,
    "icon_base_64" TEXT,
    "color_code" TEXT,
    "data_cadastro" TIMESTAMP(3) NOT NULL,
    "data_atualizacao" TIMESTAMP(3),

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "products_nome_key" ON "products"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "products_chave_key" ON "products"("chave");
