import { IntegrationErrorLogs, IntegrationLog, IntegrationsControl, IntegrationsProcess } from '@prisma/client';

interface IIntegrationsRepository {
  getIntegrationsLogs(): Promise<IntegrationLog[] | null>
  getIntegrationConfig(integration: IntegrationsProcess): Promise<IntegrationsControl | null>
  canRun(integration: IntegrationsProcess): Promise<boolean>
  changeIntegrationRunningStatus(integration: IntegrationsProcess, status: boolean): Promise<void>
  updateLastRunDate(integration: IntegrationsProcess): Promise<void>
  saveErrorLog(log: Pick<IntegrationErrorLogs, 'registerID' | 'message' | 'process'>): Promise<IntegrationErrorLogs | null>
  addIntegrationProcess(process: IntegrationsProcess): Promise<IntegrationsControl | null>

}

export { IIntegrationsRepository };
