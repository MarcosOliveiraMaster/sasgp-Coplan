-- CreateTable
CREATE TABLE "IntegrationsControl" (
    "id" TEXT NOT NULL,
    "last_run_date" TIMESTAMP(3) NOT NULL,
    "integration" "integrations_process" NOT NULL,
    "is_running" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "IntegrationsControl_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "IntegrationsControl_integration_key" ON "IntegrationsControl"("integration");
