/* eslint-disable @typescript-eslint/no-explicit-any */

import { Prisma, ServicesInfo, ServicesPlanning } from '@prisma/client';
import { ClienteMaisServices } from '../../@types/external-db/cliente-mais-services';
import { DateGroupBy } from '../../@types/internal-db/data-group-by';
import { ClientsGroupBy } from '../../@types/internal-db/clients-group-by';
import { DevGroupByMonth } from '../../@types/internal-db/dev-group-by-month';
import { AverageRateByPerson } from '../../@types/internal-db/average-rate-by-person';
import { ServicesPlanningType } from '../../@types/external-db/services-planning';
import { QuantityByChannel } from '../../@types/internal-db/quantity-by-channel';

interface IServiceInfoRepository {
  getServicesRatedPercent(): Promise<number | null>
  getAverageServiceTime(daysInterval?: number): Promise<number | null>
  getPrevious30DaysIntervalAverageServiceTime() : Promise<number | undefined>
  getLast30DaysServicesQuantity(): Promise<number | null>
  getPrevious30DaysIntervalServicesQuantity(): Promise<number | undefined>
  getLast7DaysServicesQuantity(): Promise<number | null>
  getLast12MonthsServicesQuantity(): Promise<number | null>
  getLast12MonthsFinishedServicesQuantity(): Promise<number | null>
  getLast30DaysFinishedServicesQuantity(): Promise<number | null>
  getPrevious30DaysIntervalFinishedServicesQuantity(): Promise<number | null>
  getLast7DaysFinishedServicesQuantity(): Promise<number | null>
  getLast30DaysServicesQuantityByDay(): Promise<DateGroupBy[] | null>
  getLast30DaysFinishedServicesQuantityByDay(): Promise<DateGroupBy[] | null>
  getLast12MonthsServicesQuantityByMonth(): Promise<DateGroupBy[] | null>
  getLast12MonthsFinishedServicesQuantityByMonth(): Promise<DateGroupBy[] | null>
  getLast3YearsServicesQuantityByYear(): Promise<DateGroupBy[] | null>
  getLast3YearsFinishedServicesQuantityByYear(): Promise<DateGroupBy[] | null>
  getServicesQuantityByClient(): Promise<ClientsGroupBy[] | null>
  getLast30DaysAverageRates(): Promise<number | null>
  getPrevious30DaysIntervalAverageRates(): Promise<number | null>
  getServicesByChannel(): Promise<(Prisma.PickEnumerable<Prisma.ServicesInfoGroupByOutputType, 'canalAtendimento'> & { _count: { canalAtendimento: number } })[] | null>
  getServicesByChannelWithCalls() : Promise<QuantityByChannel[] | null>
  getServicesByPersonByMonth(): Promise<DevGroupByMonth[] | null>
  getServicesByPersonByYear(): Promise<DevGroupByMonth[] | null>
  getAverageRateByPerson(): Promise<AverageRateByPerson[] | null>
  getTotalAccumulatedServices(): Promise<any>
  create(service: ClienteMaisServices): Promise<ServicesInfo | null>
  insertServicePlanning(planning: ServicesPlanningType): Promise<ServicesPlanning | null>
  getLast30DaysFinishedServicesQuantityStock(): Promise<number | null>
}

export { IServiceInfoRepository };
