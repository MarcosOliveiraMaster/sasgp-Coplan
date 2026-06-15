/* eslint-disable @typescript-eslint/no-explicit-any */

import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';
import { NewVsFinishedDTO } from './new-vs-finished-dto';

class NewVsFinishedUseCase {
  constructor(
    private servicesInfoRepository: IServiceRepository,
  ) {}

  async execute(data: NewVsFinishedDTO) {
    const [
      last7DaysServicesQuantityByDay,
      last7DaysFinishedServicesQuantityByDay,
      last7DaysFinishedServicesQuantityByDayStock,
      last7DaysAccumulatedServicesQuantityByDay,
      last30DaysServicesQuantityByDay,
      last30DaysFinishedServicesQuantityByDay,
      last30DaysFinishedServicesQuantityByDayStock,
      last30DaysAccumulatedServicesQuantityByDay,
      last12MonthsServicesQuantityByMonth,
      last12MonthsFinishedServicesQuantityByMonth,
      last12MonthsFinishedServicesQuantityByMonthStock,
      last12MonthsAccumulatedServicesQuantityByMonth,
      last3YearsServicesQuantityByYear,
      last3YearsFinishedServicesQuantityByYear,
      last3YearsFinishedServicesQuantityByYearStock,
      last3YearsAccumulatedServicesQuantityByYear,
      servicesQuantityByMonth,
      finishedServicesQuantityByMonth,
      finishedServicesQuantityByMonthStock,
      accumulatedServicesQuantityByMonth,
      getTotalYears
    ] = await Promise.all([
      this.servicesInfoRepository.getLast7DaysServicesQuantityByDay(data.channel, data.product),
      this.servicesInfoRepository.getLast7DaysFinishedServicesQuantityByDay(data.channel, data.product),
      this.servicesInfoRepository.getLast7DaysFinishedServicesQuantityByDayStock(data.channel, data.product),
      this.servicesInfoRepository.getAccumulatedServicesByFilter(6, 'day', data.channel, data.product),
      this.servicesInfoRepository.getLast30DaysServicesQuantityByDay(data.channel, data.product),
      this.servicesInfoRepository.getLast30DaysFinishedServicesQuantityByDay(data.channel, data.product),
      this.servicesInfoRepository.getLast30DaysFinishedServicesQuantityByDayStock(data.channel, data.product),
      this.servicesInfoRepository.getAccumulatedServicesByFilter(29, 'day', data.channel, data.product),
      this.servicesInfoRepository.getLast12MonthsServicesQuantityByMonth(data.channel, data.product),
      this.servicesInfoRepository.getLast12MonthsFinishedServicesQuantityByMonth(data.channel, data.product),
      this.servicesInfoRepository.getLast12MonthsFinishedServicesQuantityByMonthStock(data.channel, data.product),
      this.servicesInfoRepository.getAccumulatedServicesByFilter(12, 'month', data.channel, data.product),
      this.servicesInfoRepository.getLast3YearsServicesQuantityByYear(data.channel, data.product),
      this.servicesInfoRepository.getLast3YearsFinishedServicesQuantityByYear(data.channel, data.product),
      this.servicesInfoRepository.getLast3YearsFinishedServicesQuantityByYearStock(data.channel, data.product),
      this.servicesInfoRepository.getAccumulatedServicesByFilter(2, 'year', data.channel, data.product),
      this.servicesInfoRepository.getServicesQuantityByMonth(data.year, data.channel, data.product),
      this.servicesInfoRepository.getFinishedServicesQuantityByMonth(data.year, data.channel, data.product),
      this.servicesInfoRepository.getFinishedServicesQuantityByMonthStock(data.year, data.channel, data.product),
      this.servicesInfoRepository.getAccumulatedServicesQuantityByMonth(data.year, data.channel, data.product),
      this.servicesInfoRepository.getTotalYears(),
    ]);

    const last7DaysServicesStockByDay = last7DaysServicesQuantityByDay?.map((obj) => {
      const finishedThisMonth = last7DaysFinishedServicesQuantityByDayStock?.find( finished => new Date(finished.date).toISOString().split('T')[0] == new Date(obj.date).toISOString().split('T')[0] );

      const stock = obj.quantity - (finishedThisMonth?.quantity ?? 0);

      return { date: obj.date, quantity: stock };
    });

    const last30DaysServicesStockByDay = last30DaysServicesQuantityByDay?.map((obj) => {
      const finishedThisMonth = last30DaysFinishedServicesQuantityByDayStock?.find( finished => new Date(finished.date).toISOString().split('T')[0] == new Date(obj.date).toISOString().split('T')[0] );

      const stock = obj.quantity - (finishedThisMonth?.quantity ?? 0);

      return { date: obj.date, quantity: stock };
    });

    const last12MonthsServicesStockByMonth = last12MonthsServicesQuantityByMonth?.map((obj) => {
      const finishedThisMonth = last12MonthsFinishedServicesQuantityByMonthStock?.find( finished => new Date(finished.date).toISOString().split('T')[0] == new Date(obj.date).toISOString().split('T')[0] );

      const stock = obj.quantity - (finishedThisMonth?.quantity ?? 0);

      return { date: obj.date, quantity: stock };
    });

    const last3YearsServicesStockByYear = last3YearsServicesQuantityByYear?.map((obj) => {
      const finishedThisMonth = last3YearsFinishedServicesQuantityByYearStock?.find( finished => new Date(finished.date).toISOString().split('T')[0] == new Date(obj.date).toISOString().split('T')[0] );

      const stock = obj.quantity - (finishedThisMonth?.quantity ?? 0);

      return { date: obj.date, quantity: stock };
    });

    const servicesQuantityByMonthByYear = servicesQuantityByMonth?.map((obj) => {
      return { date: obj.date, quantity: obj.quantity };
    });

    const stockServicesQuantityByMonthByYear = servicesQuantityByMonth?.map((obj) => {
      const finishedThisMonth = finishedServicesQuantityByMonthStock?.find( finished => new Date(finished.date).toISOString().split('T')[0] == new Date(obj.date).toISOString().split('T')[0] );

      const stock = obj.quantity - (finishedThisMonth?.quantity ?? 0);

      return { date: obj.date, quantity: stock };
    });

    const totalYears = getTotalYears?.map((year: any) => {
      return year.totalyears;
    });

    return {
      last7DaysServicesQuantityByDay,
      last7DaysFinishedServicesQuantityByDay,
      last7DaysServicesStockByDay,
      last7DaysAccumulatedServicesQuantityByDay,
      last30DaysServicesQuantityByDay,
      last30DaysFinishedServicesQuantityByDay,
      last30DaysServicesStockByDay,
      last30DaysAccumulatedServicesQuantityByDay,
      last12MonthsServicesQuantityByMonth,
      last12MonthsFinishedServicesQuantityByMonth,
      last12MonthsServicesStockByMonth,
      last12MonthsAccumulatedServicesQuantityByMonth,
      last3YearsServicesQuantityByYear,
      last3YearsFinishedServicesQuantityByYear,
      last3YearsServicesStockByYear,
      last3YearsAccumulatedServicesQuantityByYear,
      servicesQuantityByMonthByYear,
      finishedServicesQuantityByMonth,
      stockServicesQuantityByMonthByYear,
      accumulatedServicesQuantityByMonth,
      totalYears,
    };
  }
}

export { NewVsFinishedUseCase };
