import { EmployeesClienteMais } from '@prisma/client';
import { EmployeesClientemaisType } from '../../@types/external-db/employees-clientemais';

interface IEmployeesClientemaisRepository {
  create(employeeInfo: EmployeesClientemaisType): Promise<EmployeesClienteMais | null>
  employeesQuantityByType(channel?: string, product?: number, initialDate?: Date, finalDate?: Date): Promise<unknown | null>
  servicesQuantityByEmployeeByYear(year: number, product: number, channel: string): Promise<any | null>
  seenServicesByEmployeeByYear(year: number, product: number, channel: string): Promise<any>
  servedServicesByEmployeeByYear(year: number, product: number, channel: string): Promise<any>
  servicesQuantityByEmployeeByMonth(userID: number, year: number, product: number, channel: string): Promise<unknown | null>
  averageServiceQuantityByEmployeeByYear(userID: number, year: number, product: number, channel: string): Promise<number | null>
  averageServiceRateByEmployeeByYear(userID: number, year: number): Promise<number | null>
  totalServicesQuantityByEmployeeByYear(userID: number, year: number): Promise<number | null>
  ratedServicesQuantityByEmployeeByYear(userID: number, year: number): Promise<number | null>
  averageServicesTimeByEmployeeByYear(userID: number, year: number): Promise<number | null>
}

export { IEmployeesClientemaisRepository };
