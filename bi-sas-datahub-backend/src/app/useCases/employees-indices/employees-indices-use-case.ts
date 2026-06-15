import { IServiceInfoRepository } from '../../repositories/interfaces/i-service-info-repository';

class EmployeesIndicesUseCase {
  constructor(
    private servicesInfoRepository: IServiceInfoRepository,
  ) {}

  async execute() {
    const [
      servicesByPersonByMonthObj,
      servicesByPersonByYearObj,
      averageRateByPerson

    ] = await Promise.all([
      this.servicesInfoRepository.getServicesByPersonByMonth(),
      this.servicesInfoRepository.getServicesByPersonByYear(),
      this.servicesInfoRepository.getAverageRateByPerson()
    ]);

    const servicesByPersonByMonth = servicesByPersonByMonthObj?.map( obj => {
      return { name: obj.name, quantity: Number(obj.quantity), date: new Date(obj.date).toISOString().split('T')[0] };
    } );

    const servicesByPersonByYear = servicesByPersonByYearObj?.map( obj => {
      return { name: obj.name, quantity: Number(obj.quantity), date: new Date(obj.date).getUTCFullYear() };
    } );

    return {
      servicesByPersonByMonth,
      servicesByPersonByYear,
      averageRateByPerson
    };
  }
}

export { EmployeesIndicesUseCase };
