import { IntegrationErrorLogs, IntegrationLog, IntegrationsControl, IntegrationsProcess } from '@prisma/client';
import { internalDB } from '../../database/internal-db';
import { IIntegrationsRepository } from '../interfaces/i-integrations-repository';
import { toISOString } from '../../utils/to-iso-string-helper';
import dayjs from 'dayjs';

import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

class IntegrationsRepository implements IIntegrationsRepository {
  async getIntegrationsLogs(): Promise<IntegrationLog[] | null> {
    const logs = await internalDB.integrationLog.findMany();

    return logs;
  }

  async getIntegrationConfig(integration: IntegrationsProcess): Promise<IntegrationsControl | null> {
    const integrationConfig = await internalDB.integrationsControl.findUnique({
      where: { integration },
    });

    return integrationConfig;
  }

  async canRun(integration: IntegrationsProcess): Promise<boolean> {
    const integrationConfig = await internalDB.integrationsControl.findUnique({
      where: { integration },
    });

    const canRun = (!integrationConfig?.isRunning) && integrationConfig?.isActive;

    return canRun ?? false;
  }

  async changeIntegrationRunningStatus(integration: IntegrationsProcess, status: boolean): Promise<void> {
    await internalDB.integrationsControl.update({
      where: { integration },
      data: { isRunning: status },
    });
  }

  async updateLastRunDate(integration: IntegrationsProcess): Promise<void> {
    const lastRunDate = toISOString();

    await internalDB.integrationsControl.update({
      where: { integration },
      data: { lastRunDate: lastRunDate },
    });
  }

  async saveErrorLog(log: {registerID: number | string, message: string, process: IntegrationsProcess}): Promise<IntegrationErrorLogs | null> {
    const registeredLog = await internalDB.integrationErrorLogs.create({
      data: {
        registerID: log.registerID.toString(),
        message: log.message,
        process: log.process
      },
    });

    return registeredLog;
  }

  async addIntegrationProcess(process: IntegrationsProcess): Promise<IntegrationsControl | null> {
    const createdProcess = await internalDB.integrationsControl.create({
      data: {
        integration: process,
        lastRunDate: dayjs().tz('America/Sao_Paulo').subtract(1, 'year').toISOString()
      },
    });

    return createdProcess;
  }
}

export { IntegrationsRepository };
