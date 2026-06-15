import { Request, Response } from 'express';
import { EmployeesQuantityByTypeUseCase } from './employee-by-type-use-case';

class EmployeesQuantityByTypeController {
  constructor(
    private employeesQuantityByTypeUseCase: EmployeesQuantityByTypeUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const {channel, product, initialDate, finalDate } = req.query;

    const servicesQuantity = await this.employeesQuantityByTypeUseCase.execute({channel,product, initialDate, finalDate });

    return res.json(servicesQuantity);
  }
}

export { EmployeesQuantityByTypeController };
