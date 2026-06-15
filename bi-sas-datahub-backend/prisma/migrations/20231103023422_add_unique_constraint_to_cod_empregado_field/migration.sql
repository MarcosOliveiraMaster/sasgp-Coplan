/*
  Warnings:

  - A unique constraint covering the columns `[cod_empregado]` on the table `employes_info` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "employes_info_cod_empregado_key" ON "employes_info"("cod_empregado");
