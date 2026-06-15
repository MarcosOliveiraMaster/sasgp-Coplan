import { IEmployeesRepository } from '../../repositories/interfaces/i-employees-repository';

class HrIndicesUseCase {
  constructor(
    private employeesRepository: IEmployeesRepository,
  ) {}

  async execute() {
    const [
      activeEmployees,
      averageIncome,
      developersQuantity,
      averageDevelopersMonthlyHours,
      averageIncomeBySectorObj,
      employeesBySectorObj,
      employeesByRoleObj,
      employeesAbsencesByReasonObj,
      last12MonthsHireQuantityByMonthObj,
      last12MonthsAbsencesInfoQuantityByMonthObj,
      servicesByMonthAndDevObj,
      totalHoursByMonthAndDevObj
    ] = await Promise.all([
      this.employeesRepository.getActiveEmployees(),
      this.employeesRepository.getEmployeesAverageIncome(),
      this.employeesRepository.getDevelopersQuantity(),
      this.employeesRepository.getAverageDevelopersMonthlyHours(),
      this.employeesRepository.getAverageIncomeBySector(),
      this.employeesRepository.getEmployeesBySector(),
      this.employeesRepository.getEmployeesByRole(),
      this.employeesRepository.getEmployeesAbsencesByReason(),
      this.employeesRepository.getLast12MonthsHireQuantityByMonth(),
      this.employeesRepository.getLast12MonthsAbsencesInfoQuantityByMonth(),
      this.employeesRepository.getServicesByMonthAndDev(),
      this.employeesRepository.getTotalHoursByMonthAndDev(),
    ]);

    const employeesBySector = employeesBySectorObj?.map(obj => {
      return { sector: obj.descSetor, quantity: obj._count.descSetor };
    });

    const employeesByRole = employeesByRoleObj?.map(obj => {
      return { role: obj.descFuncao, quantity: obj._count.descFuncao };
    });

    const employeesAbsencesByReason = employeesAbsencesByReasonObj?.map(obj => {
      return { reason: obj.descMovGFIPAfast, quantity: obj._count.descMovGFIPAfast };
    });

    const last12MonthsHireQuantityByMonth = last12MonthsHireQuantityByMonthObj?.map( obj => {
      return { month: new Date(obj.date).getUTCMonth() + 1, quantity: Number(obj.quantity) };
    } );

    const last12MonthsAbsencesInfoQuantityByMonth = last12MonthsAbsencesInfoQuantityByMonthObj?.map( obj => {
      return { month: new Date(obj.date).getUTCMonth() + 1, quantity: Number(obj.quantity) };
    } );

    const averageIncomeBySector = averageIncomeBySectorObj.map( obj => {
      return { sector: obj.descSetor ?? 'OUTROS', averageIncome: Number(obj._avg.vlrRemuneracao).toFixed(2) };
    } );

    const servicesByMonthAndDev = servicesByMonthAndDevObj?.map( obj => {
      return { name: obj.name, month: new Date(obj.date).getUTCMonth() + 1, year: new Date(obj.date).getUTCFullYear(), quantity: Number(obj.quantity) };
    } );

    const totalHoursByMonthAndDev = totalHoursByMonthAndDevObj?.map( obj => {
      return { name: obj.name, month: new Date(obj.date).getUTCMonth() + 1, year: new Date(obj.date).getUTCFullYear(), quantity: Number(obj.quantity) };
    } );

    return {
      activeEmployees,
      averageIncome: Number(averageIncome).toFixed(2),
      developersQuantity,
      AverageDevelopersMonthlyHours: Number(averageDevelopersMonthlyHours).toFixed(1),
      averageIncomeBySector,
      employeesBySector,
      employeesByRole,
      employeesAbsencesByReason,
      last12MonthsHireQuantityByMonth,
      last12MonthsAbsencesInfoQuantityByMonth,
      servicesByMonthAndDev,
      totalHoursByMonthAndDev
    };
  }
}

export { HrIndicesUseCase };
