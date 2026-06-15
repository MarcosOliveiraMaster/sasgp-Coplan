-- CreateTable
CREATE TABLE "integration_error_logs" (
    "id" TEXT NOT NULL,
    "register_id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "process" "integrations_process" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "integration_error_logs_pkey" PRIMARY KEY ("id")
);
