import { Devs } from '@prisma/client';
import { DevsCoplan } from '../../@types/external-db/devs-coplan';
import { DevOsQuantityByMonth } from '../../@types/internal-db/dev-os-quantity-by-month';
import { DevDetails } from '../../@types/internal-db/dev-details';
import { PlannedTime } from '../../@types/internal-db/time_by_dev';

interface IDevRepository {
  getAll(): Promise<Devs[] | null>
  getDevOsQuantityByMonth(year?: number, product?: number, initialDate?: string, finalDate?: string, status?: number): Promise<DevOsQuantityByMonth[] | null>
  getDevOsTimeByMonth(year?: number, product?: number, initialDate?: string, finalDate?: string, status?: number): Promise<DevOsQuantityByMonth[] | null>
  getDevOsDetails(devID: number, page: number, limit: number, status?: string, initialDate?: string, finalDate?: string, product?: number, search?: string): Promise<DevDetails[] | null>
  getTotalPlannedTime(devId: number, initialDate?: string, finalDate?: string, product?: number | string): Promise<any>
  getDevServiceIds(devId: number, initialDate?: string, finalDate?: string, product?: number | string): Promise<any>
  getDevQuantityByStatus(devId: number, initialDate?: string, finalDate?: string, product?: number | string): Promise<any>
  getPlannedByDev(status?: number[], product?: number): Promise<PlannedTime[]>
  getOngoingByDev(product?: number): Promise<Array<{usuario_id: number, id: string}>>
  getDevOSByStatus(status: number, product?: number): Promise<Array<{usuario_id: number, quantity: number}>>
  create(dev: DevsCoplan): Promise<Devs | null>
}

export { IDevRepository };
