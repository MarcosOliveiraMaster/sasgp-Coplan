/* eslint-disable @typescript-eslint/no-explicit-any */
import { DateGroupBy } from '../../@types/internal-db/data-group-by';

interface IServiceRepository {
  getTotalYears(): Promise<unknown[]>;
  getServicesQuantity(finished: boolean, channel?: string, product?: number, initialDate?: string, finalDate?: string): Promise<number | null>;
  getFinishedStockServicesQuantity(channel?: string, product?: number, initialDate?: string, finalDate?: string): Promise<number | null>
  getServicesQuantityByYear(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getServicesQuantityByMonth(year:number, channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getFinishedServicesQuantityByMonth(year:number, channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getAccumulatedServicesQuantityByMonth(year: number, channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getServicesQuantityByChannel(product?: number, initialDate?: string, finalDate?: string): Promise<unknown>
  getServicesQuantityByClient(channel?: string, product?: number, initialDate?: string, finalDate?: string): Promise<unknown>
  getServicesQuantityByProduct(channel?: string, initialDate?: string, finalDate?: string): Promise<unknown>
  getLast7DaysServicesQuantityByDay(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast7DaysFinishedServicesQuantityByDay(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast7DaysFinishedServicesQuantityByDayStock(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast30DaysServicesQuantityByDay(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast30DaysFinishedServicesQuantityByDay(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast12MonthsServicesQuantityByMonth(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast12MonthsFinishedServicesQuantityByMonth(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast3YearsServicesQuantityByYear(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast3YearsFinishedServicesQuantityByYear(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getAccumulatedServicesByFilter(interval: number, type: 'day'|'month'|'year', channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getClientServicesQuantityByYear(client: number, channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getClientUnfinishedServicesByYear(client: number, channel?: string, product?: number) : Promise<DateGroupBy[] | null>
  getClientLast30DaysServiceQuantity(client: number, channel?: string, product?: number) : Promise<DateGroupBy[] | null>
  getClientEvaluationRatioByYear(client: number, channel?: string, product?: number) : Promise<DateGroupBy[] | null>
  getClientAverageServiceTimeByYear(client: number, channel?: string, product?: number) : Promise<DateGroupBy[] | null>
  getServiceByStatus(product?: number) : Promise<Array<{quantity: number, status: number}> | null>
  getClientServicesByProduct(client: number, channel?: string, product?: number) : Promise<Array<{quantity: string, produto: string}> | null >
  getTotalAccumulatedServices(channel?: string, product?: number, date?: string): Promise<number | null>
  servicesQuantityByUserType(channel?: string, product?: number, initialDate?: Date, finalDate?: Date): Promise<unknown>
  getServicesQuantityByClientByMonth(clientId: number, year: number): Promise<any[]>
  getLast30DaysFinishedServicesQuantityByDayStock(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast12MonthsFinishedServicesQuantityByMonthStock(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getLast3YearsFinishedServicesQuantityByYearStock(channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getFinishedServicesQuantityByMonthStock(year: number, channel?: string, product?: number): Promise<DateGroupBy[] | null>
  getPrevious30DaysIntervalServicesQuantityByChannel(channel?: string): Promise<number | null>
  getPrevious30DaysIntervalFinishedServicesQuantityByChannel(channel?: string): Promise<number | null>
  getStockOsList(type: 'new' | 'finished' | 'stock' | 'accumulated', initialDate: string, finalDate: string, channel?: string, product?: number, page?: number, limit?: number, search?: string, atendente?: string, cliente?: string): Promise<{ data: any[]; total: number } | null>
  getStockOsGroupBy(type: 'new' | 'finished' | 'stock' | 'accumulated', initialDate: string, finalDate: string, groupBy: 'responsavel' | 'cliente', channel?: string, product?: number, metric?: 'count' | 'sum_time'): Promise<{ name: string; value: number }[] | null>
}

export { IServiceRepository };
