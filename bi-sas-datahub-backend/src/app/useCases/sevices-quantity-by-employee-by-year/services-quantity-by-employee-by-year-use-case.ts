import { IEmployeesClientemaisRepository } from '../../repositories/interfaces/i-employees-clientemais-repository';
import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';
import { ServicesQuantityByEmployeeByYearDTO } from './services-quantity-by-employee-by-year-dto';

class ServicesQuantityByEmployeeByYearUseCase {
  constructor(
    private employeesClientemaisRepository: IEmployeesClientemaisRepository,
    private servicesRepository: IServiceRepository
  ) {}

  async execute(data: ServicesQuantityByEmployeeByYearDTO) {
    const [
      servicesQuantity,
      seenServices,
      servedServices,
      totalYears
    ] = await Promise.all([
      this.employeesClientemaisRepository.servicesQuantityByEmployeeByYear(data.year, data.product, data.channel),
      this.employeesClientemaisRepository.seenServicesByEmployeeByYear(data.year, data.product, data.channel),
      this.employeesClientemaisRepository.servedServicesByEmployeeByYear(data.year, data.product, data.channel),
      this.servicesRepository.getTotalYears()
    ]);

    const totalYearsList = totalYears?.map((obj: any) => {
      return obj.totalyears;
    });

    const servicesByEmployeeByYear = servicesQuantity.map((obj: any) => {
      const employeeSeenServices = seenServices.find((elm: any) => elm.id == obj.id);
      const employeeServedServices = servedServices.find((elm: any) => elm.id == obj.id);
      return {
        ...obj,
        seen: employeeSeenServices?.quantity ?? 0,
        served: employeeServedServices?.quantity ?? 0
      };
    });

    return {
      servicesQuantity: servicesByEmployeeByYear,
      totalYearsList
    };
  }
}

export { ServicesQuantityByEmployeeByYearUseCase };
