import { IEmployeesRepository } from '../../repositories/interfaces/i-employees-repository';
import { IServiceInfoRepository } from '../../repositories/interfaces/i-service-info-repository';
import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';

class HomeIndicesUseCase {
  constructor(
    private servicesRepository: IServiceRepository,
    private servicesInfoRepository: IServiceInfoRepository,
    private employeesRepository: IEmployeesRepository,
  ) { }

  private getGrowthRate(initialValue: number, finalValue: number): number {
    const growthRate = ( ( finalValue - initialValue ) * 100.0 / initialValue ).toFixed(1);
    return Number(growthRate);
  }

  async execute(channel?: string) {
    const activeChannel = channel && channel !== 'Todos' ? channel : undefined;

    const [
      averageServiceTime,
      previous30DaysIntervalAverageServiceTime,
      servicesRatedPercent,
      last30DaysServicesQuantity,
      previous30DaysIntervalServicesQuantity,
      last7DaysServicesQuantity,
      last12MonthsServicesQuantity,
      last12MonthsFinishedServicesQuantity,
      last30DaysFinishedServicesQuantity,
      last30DaysFinishedServicesQuantityStock,
      previous30DaysIntervalFinishedServicesQuantity,
      last7DaysFinishedServicesQuantity,
      last30DaysAverageRates,
      previous30DaysIntervalAverageRates,
      activeEmployees,
      averageIncome,
      employeesBySectorObj,
      employeesAbsencesByReasonObj,
      last30DaysServicesQuantityByDayObj,
      last30DaysFinishedServicesQuantityByDayObj,
      last12MonthsServicesQuantityByMonthObj,
      last12MonthsFinishedServicesQuantityByMonthObj,
      last3YearsServicesQuantityByYearObj,
      last3YearsFinishedServicesQuantityByYearObj,
      servicesQuantityByClientObj,
      servicesByChannelObj,
      totalAccumulatedServices
    ] = await Promise.all([
      this.servicesInfoRepository.getAverageServiceTime(30),
      this.servicesInfoRepository.getPrevious30DaysIntervalAverageServiceTime(),
      this.servicesInfoRepository.getServicesRatedPercent(),
      this.servicesInfoRepository.getLast30DaysServicesQuantity(),
      this.servicesInfoRepository.getPrevious30DaysIntervalServicesQuantity(),
      this.servicesInfoRepository.getLast7DaysServicesQuantity(),
      this.servicesInfoRepository.getLast12MonthsServicesQuantity(),
      this.servicesInfoRepository.getLast12MonthsFinishedServicesQuantity(),
      this.servicesInfoRepository.getLast30DaysFinishedServicesQuantity(),
      this.servicesInfoRepository.getLast30DaysFinishedServicesQuantityStock(),
      this.servicesInfoRepository.getPrevious30DaysIntervalFinishedServicesQuantity(),
      this.servicesInfoRepository.getLast7DaysFinishedServicesQuantity(),
      this.servicesInfoRepository.getLast30DaysAverageRates(),
      this.servicesInfoRepository.getPrevious30DaysIntervalAverageRates(),
      this.employeesRepository.getActiveEmployees(),
      this.employeesRepository.getEmployeesAverageIncome(),
      this.employeesRepository.getEmployeesBySector(),
      this.employeesRepository.getEmployeesAbsencesByReason(),
      this.servicesInfoRepository.getLast30DaysServicesQuantityByDay(),
      this.servicesInfoRepository.getLast30DaysFinishedServicesQuantityByDay(),
      this.servicesInfoRepository.getLast12MonthsServicesQuantityByMonth(),
      this.servicesInfoRepository.getLast12MonthsFinishedServicesQuantityByMonth(),
      this.servicesInfoRepository.getLast3YearsServicesQuantityByYear(),
      this.servicesInfoRepository.getLast3YearsFinishedServicesQuantityByYear(),
      this.servicesInfoRepository.getServicesQuantityByClient(),
      this.servicesInfoRepository.getServicesByChannelWithCalls(),
      this.servicesInfoRepository.getTotalAccumulatedServices()
    ]);

    // Mutable metrics — overridden when a canal filter is active
    let filteredLast30DaysServicesQuantity = Number(last30DaysServicesQuantity);
    let filteredPrevious30DaysIntervalServicesQuantity = Number(previous30DaysIntervalServicesQuantity);
    let filteredLast30DaysFinishedServicesQuantity = Number(last30DaysFinishedServicesQuantity);
    let filteredLast30DaysFinishedServicesQuantityStock = Number(last30DaysFinishedServicesQuantityStock);
    let filteredPrevious30DaysIntervalFinishedServicesQuantity = Number(previous30DaysIntervalFinishedServicesQuantity);
    let filteredTotalAccumulatedServices = totalAccumulatedServices;

    if (activeChannel) {
      const [
        channelServicesByDay,
        channelFinishedServicesByDay,
        channelFinishedServicesStockByDay,
        channelPrev30Services,
        channelPrev30FinishedServices,
        channelAccumulated,
      ] = await Promise.all([
        this.servicesRepository.getLast30DaysServicesQuantityByDay(activeChannel),
        this.servicesRepository.getLast30DaysFinishedServicesQuantityByDay(activeChannel),
        this.servicesRepository.getLast30DaysFinishedServicesQuantityByDayStock(activeChannel),
        this.servicesRepository.getPrevious30DaysIntervalServicesQuantityByChannel(activeChannel),
        this.servicesRepository.getPrevious30DaysIntervalFinishedServicesQuantityByChannel(activeChannel),
        this.servicesRepository.getTotalAccumulatedServices(activeChannel),
      ]);

      filteredLast30DaysServicesQuantity = channelServicesByDay?.reduce((s, d) => s + Number(d.quantity), 0) ?? 0;
      filteredLast30DaysFinishedServicesQuantity = channelFinishedServicesByDay?.reduce((s, d) => s + Number(d.quantity), 0) ?? 0;
      filteredLast30DaysFinishedServicesQuantityStock = channelFinishedServicesStockByDay?.reduce((s, d) => s + Number(d.quantity), 0) ?? 0;
      filteredPrevious30DaysIntervalServicesQuantity = Number(channelPrev30Services);
      filteredPrevious30DaysIntervalFinishedServicesQuantity = Number(channelPrev30FinishedServices);
      filteredTotalAccumulatedServices = channelAccumulated;
    }

    const employeesBySector = employeesBySectorObj?.map(obj => {
      return { sector: obj.descSetor, quantity: obj._count.descSetor };
    });


    const employeesAbsencesByReason = employeesAbsencesByReasonObj?.map(obj => {
      return { reason: obj.descMovGFIPAfast, quantity: obj._count.descMovGFIPAfast };
    });

    const last30DaysServicesQuantityByDay = last30DaysServicesQuantityByDayObj?.map( obj => {
      return { date: new Date(obj.date).toISOString().split('T')[0], quantity: Number(obj.quantity) };
    } );

    const last30DaysFinishedServicesQuantityByDay = last30DaysFinishedServicesQuantityByDayObj?.map( obj => {
      return { date: new Date(obj.date).toISOString().split('T')[0], quantity: Number(obj.quantity) };
    } );

    const last30DaysServicesStockByDay = last30DaysServicesQuantityByDay?.map( obj => {
      const finishedToday = last30DaysFinishedServicesQuantityByDay?.find( finished => finished.date == obj.date );

      const stock = obj.quantity - (finishedToday?.quantity ?? 0);

      return { date: obj.date, stock };
    } );

    const last12MonthsServicesQuantityByMonth = last12MonthsServicesQuantityByMonthObj?.map( obj => {
      return { month: new Date(obj.date).getUTCMonth() + 1, quantity: Number(obj.quantity) };
    } );

    const last12MonthsFinishedServicesQuantityByMonth = last12MonthsFinishedServicesQuantityByMonthObj?.map( obj => {
      return { month: new Date(obj.date).getUTCMonth() + 1, quantity: Number(obj.quantity) };
    } );

    const last12MonthsServicesStockByMonth = last12MonthsServicesQuantityByMonth?.map((obj) => {
      const finishedThisMonth = last12MonthsFinishedServicesQuantityByMonth?.find( finished => finished.month == obj.month );

      const stock = obj.quantity - (finishedThisMonth?.quantity ?? 0);

      return { month: obj.month, stock };
    });

    const last3YearsServicesQuantityByYear = last3YearsServicesQuantityByYearObj?.map( obj => {
      return { year: new Date(obj.date).getUTCFullYear(), quantity: Number(obj.quantity) };
    } );

    const last3YearsFinishedServicesQuantityByYear = last3YearsFinishedServicesQuantityByYearObj?.map( obj => {
      return { year: new Date(obj.date).getUTCFullYear(), quantity: Number(obj.quantity) };
    } );

    const last3yearsServicesStockByYear = last3YearsServicesQuantityByYear?.map( obj => {
      const finishedThisYear = last3YearsFinishedServicesQuantityByYear?.find( finished => finished.year == obj.year );

      const stock = obj.quantity - (finishedThisYear?.quantity ?? 0);

      return { year: obj.year, stock };
    } );

    const servicesQuantityByClient = servicesQuantityByClientObj?.map( info => {
      return { client: info.client, quantity: Number(info.quantity) };
    } );

    const servicesByChannel = servicesByChannelObj?.map( obj => {
      return { channel: obj.channel, quantity: Number(obj.quantity) };
    } );

    const last30DaysStock = filteredLast30DaysServicesQuantity - filteredLast30DaysFinishedServicesQuantityStock;
    const previous30DaysIntervalStock = filteredPrevious30DaysIntervalServicesQuantity - filteredPrevious30DaysIntervalFinishedServicesQuantity;

    const stockGrowthRate = this.getGrowthRate(previous30DaysIntervalStock, last30DaysStock);

    const servicesQuantityGrowthRate = this.getGrowthRate(filteredPrevious30DaysIntervalServicesQuantity, filteredLast30DaysServicesQuantity);

    const averageServiceTimeGrowthRate = this.getGrowthRate(Number(previous30DaysIntervalAverageServiceTime), Number(averageServiceTime));

    const averageRateGrowthRate = this.getGrowthRate(Number(previous30DaysIntervalAverageRates), Number(last30DaysAverageRates));

    const finishedServicesGrowthRate = this.getGrowthRate(filteredPrevious30DaysIntervalFinishedServicesQuantity, filteredLast30DaysFinishedServicesQuantity);

    return {
      averageServiceTime: Number(averageServiceTime).toFixed(1),
      averageServiceTimeGrowthRate,
      servicesRatedPercent: Number(servicesRatedPercent).toFixed(1),
      last30DaysServicesQuantity: filteredLast30DaysServicesQuantity,
      servicesQuantityGrowthRate,
      last7DaysServicesQuantity: Number(last7DaysServicesQuantity),
      last12MonthsServicesQuantity: Number(last12MonthsServicesQuantity),
      last30DaysFinishedServicesQuantity: filteredLast30DaysFinishedServicesQuantity,
      finishedServicesGrowthRate,
      last7DaysFinishedServicesQuantity: Number(last7DaysFinishedServicesQuantity),
      last12MonthsFinishedServicesQuantity: Number(last12MonthsFinishedServicesQuantity),
      activeEmployees,
      averageIncome: Number(averageIncome).toFixed(2),
      last30DaysStock,
      stockGrowthRate,
      last7DaysStock: (Number(last7DaysServicesQuantity) ?? 0) - (Number(last7DaysFinishedServicesQuantity) ?? 0),
      last12MonthsStock: (Number(last12MonthsServicesQuantity) ?? 0) - (Number(last12MonthsFinishedServicesQuantity) ?? 0),
      last30DaysAverageRates: Number(last30DaysAverageRates).toFixed(1),
      averageRateGrowthRate,
      totalAccumulatedServices: filteredTotalAccumulatedServices,
      last30DaysServicesQuantityByDay,
      last30DaysFinishedServicesQuantityByDay,
      last30DaysServicesStockByDay,
      last7DaysServicesQuantityByDay: last30DaysServicesQuantityByDay?.slice(0, 7),
      last7DaysFinishedServicesQuantityByDay: last30DaysFinishedServicesQuantityByDay?.slice(0, 7),
      last12MonthsServicesQuantityByMonth,
      last12MonthsFinishedServicesQuantityByMonth,
      last12MonthsServicesStockByMonth,
      last3YearsServicesQuantityByYear,
      last3YearsFinishedServicesQuantityByYear,
      last3yearsServicesStockByYear,
      servicesQuantityByClient,
      employeesBySector,
      employeesAbsencesByReason,
      servicesByChannel
    };

  }
}

export { HomeIndicesUseCase };
