import { EmployeesRepository } from '../../repositories/implementations/employees-repository';
import { HrIndicesController } from './hr-indices-controller';
import { HrIndicesUseCase } from './hr-indices-use-case';

const employeesRepository = new EmployeesRepository();

const hrIndicesUseCase = new HrIndicesUseCase(employeesRepository);
const hrIndicesController = new HrIndicesController(hrIndicesUseCase);

export { hrIndicesController };
