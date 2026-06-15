-- CreateEnum
CREATE TYPE "integrations_process" AS ENUM ('SERVICES_SYNC');

-- CreateTable
CREATE TABLE "integration_log" (
    "id" TEXT NOT NULL,
    "start_time" TIMESTAMP(3) NOT NULL,
    "end_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "success_quantity" INTEGER NOT NULL,
    "fail_quantity" INTEGER NOT NULL,
    "process" "integrations_process" NOT NULL,

    CONSTRAINT "integration_log_pkey" PRIMARY KEY ("id")
);
