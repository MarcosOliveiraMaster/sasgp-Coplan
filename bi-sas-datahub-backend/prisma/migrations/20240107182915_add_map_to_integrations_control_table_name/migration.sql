/*
  Warnings:

  - You are about to drop the `IntegrationsControl` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "IntegrationsControl";

-- CreateTable
CREATE TABLE "integrations_control" (
    "id" TEXT NOT NULL,
    "last_run_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "integration" "integrations_process" NOT NULL,
    "is_running" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "integrations_control_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "integrations_control_integration_key" ON "integrations_control"("integration");
