import { DevAtendimentoInfo, EmployeesAbsencesInfo, EmployesInfo, Prisma } from '@prisma/client';
import { EmployeesInfo } from '../../@types/external-db/employees-info';
import { EmployeesAbsencesInfoExternal } from '../../@types/external-db/employees-absences-info';
import { DateGroupBy } from '../../@types/internal-db/data-group-by';
import { DevOSInfo } from '../../@types/external-db/dev-os-info';
import { DevGroupByMonth } from '../../@types/internal-db/dev-group-by-month';

interface IEmployeesRepository {
  getActiveEmployees(): Promise<number | null>
  getEmployeesAverageIncome(): Promise<number | null>
  getDevelopersQuantity(): Promise<number | null>
  getAverageDevelopersMonthlyHours(): Promise<number | null>
  getAverageIncomeBySector(): Promise<(Prisma.PickEnumerable<Prisma.EmployesInfoGroupByOutputType, 'descSetor'> & { _avg: { vlrRemuneracao: number | null } })[]>
  getEmployeesBySector(): Promise<(Prisma.PickEnumerable<Prisma.EmployesInfoGroupByOutputType, 'descSetor'> & { _count: { descSetor: number } })[] | null>
  getEmployeesByRole(): Promise<(Prisma.PickEnumerable<Prisma.EmployesInfoGroupByOutputType, 'descFuncao'> & { _count: { descFuncao: number } })[] | null>
  getEmployeesAbsencesByReason(): Promise<(Prisma.PickEnumerable<Prisma.EmployeesAbsencesInfoGroupByOutputType, 'descMovGFIPAfast'> & { _count: { descMovGFIPAfast: number } })[] | null>
  getLast12MonthsHireQuantityByMonth(): Promise<DateGroupBy[] | null>
  getLast12MonthsAbsencesInfoQuantityByMonth(): Promise<DateGroupBy[] | null>
  create(employeeInfo: EmployeesInfo): Promise<EmployesInfo | null>
  findEmployeeAbsenceInfo(info: EmployeesAbsencesInfoExternal): Promise<EmployeesAbsencesInfo | null>
  insertEmployeeAbsenceInfo(info: EmployeesAbsencesInfoExternal): Promise<EmployeesAbsencesInfo | null>
  updateEmployeeAbsenceInfo(info: EmployeesAbsencesInfo): Promise<EmployeesAbsencesInfo | null>
  createDevInfo(devInfo: DevOSInfo): Promise<DevAtendimentoInfo | null>
  getServicesByMonthAndDev(): Promise<DevGroupByMonth[] | null>
  getTotalHoursByMonthAndDev(): Promise<DevGroupByMonth[] | null>
}

export { IEmployeesRepository };
