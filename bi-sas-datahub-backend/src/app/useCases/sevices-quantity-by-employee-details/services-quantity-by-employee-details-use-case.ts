import { IEmployeesClientemaisRepository } from '../../repositories/interfaces/i-employees-clientemais-repository';
import { ServicesQuantityByEmployeeDetailsDTO } from './services-quantity-by-employee-details-dto';

class ServicesQuantityByEmployeeDetailsUseCase {
  constructor(
    private employeesClientemaisRepository: IEmployeesClientemaisRepository,
  ) { }

  async execute(data: ServicesQuantityByEmployeeDetailsDTO) {
    const [
      servicesQuantityByMonth,
      averageServiceQuantityByUserByYearTotal,
      averageServiceRateByUserByYear,
      totalServicesQuantityByEmployeeByYear,
      ratedServicesQuantityByEmployeeByYear,
      averageServicesTimeByEmployeeByYear,
    ] = await Promise.all([
      this.employeesClientemaisRepository.servicesQuantityByEmployeeByMonth(data.userID, data.year, data.product, data.channel),
      this.employeesClientemaisRepository.averageServiceQuantityByEmployeeByYear(data.userID, data.year, data.product, data.channel),
      this.employeesClientemaisRepository.averageServiceRateByEmployeeByYear(data.userID, data.year),
      this.employeesClientemaisRepository.totalServicesQuantityByEmployeeByYear(data.userID, data.year),
      this.employeesClientemaisRepository.ratedServicesQuantityByEmployeeByYear(data.userID, data.year),
      this.employeesClientemaisRepository.averageServicesTimeByEmployeeByYear(data.userID, data.year)
    ]);

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    const monthsToDivide = currentYear == data.year ? currentMonth : 12;
    const averageServiceQuantityByUserByYear = (averageServiceQuantityByUserByYearTotal ?? 0) / monthsToDivide;

    return {
      servicesQuantityByMonth,
      averageServiceQuantityByUserByYear: averageServiceQuantityByUserByYear?.toFixed(2),
      averageServiceRateByUserByYear: averageServiceRateByUserByYear?.toFixed(2),
      servicesRatePercent: ((ratedServicesQuantityByEmployeeByYear ?? 0) / (totalServicesQuantityByEmployeeByYear ?? 0) * 100).toFixed(2),
      averageServicesTimeByEmployeeByYear: averageServicesTimeByEmployeeByYear?.toFixed(2)
    };
  }
}

export { ServicesQuantityByEmployeeDetailsUseCase };
