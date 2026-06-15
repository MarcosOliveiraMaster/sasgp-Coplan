import { Request, Response } from 'express';
import { EmployeesIndicesUseCase } from './employees-indices-use-case';

class EmployeesIndicesController {
  constructor(
    private employeesIndicesUseCase: EmployeesIndicesUseCase,
  ) {}

  async handler(req: Request, res: Response): Promise<Response> {
    const indices = await this.employeesIndicesUseCase.execute();

    return res.status(200).json(indices);
  }
}

export { EmployeesIndicesController };
