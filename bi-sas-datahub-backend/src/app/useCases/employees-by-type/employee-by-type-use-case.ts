import { IEmployeesClientemaisRepository } from '../../repositories/interfaces/i-employees-clientemais-repository';
import { IServiceRepository } from '../../repositories/interfaces/i-service-repository';
import { employeesQuantityByTypeDTO } from './employee-by-type-dto';

class EmployeesQuantityByTypeUseCase {
  constructor(
    private employeesClientemaisRepository: IEmployeesClientemaisRepository,
    private servicesRepository: IServiceRepository
  ) { }

  async execute(data: employeesQuantityByTypeDTO) {
    const [
      employeesQuantity,
      // totalYears
    ] = await Promise.all([
      this.employeesClientemaisRepository.employeesQuantityByType(data.channel, data.product, data.initialDate, data.finalDate),
      // this.servicesRepository.getTotalYears()
    ]);

    // const totalYearsList = totalYears?.map((obj: any) => {
    //   return obj.totalyears;
    // });

    return {
      employeesQuantity
    };
  }
}

export { EmployeesQuantityByTypeUseCase };
