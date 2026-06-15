import { Request, Response } from 'express';
import { ServicesQuantityByEmployeeByYearUseCase } from './services-quantity-by-employee-by-year-use-case';
import { servicesQuantityByEmployeeByYearValidator } from '../../schemas/services-quantity-by-employee-by-year-schema';
import { SchemaValidationError } from '../../@types/errors/schema-validation-error';

class ServicesQuantityByEmployeeByYearController {
  constructor(
    private servicesQuantityByEmployeeByYearUseCase: ServicesQuantityByEmployeeByYearUseCase,
  ) {}

  async handler(req: Request, res: Response) {
    const { year, product, channel } = req.query;

    await servicesQuantityByEmployeeByYearValidator.parseAsync({ year }).catch( err => {
      throw new SchemaValidationError(err.errors[0].message);
    } );

    const servicesQuantity = await this.servicesQuantityByEmployeeByYearUseCase.execute({ year, product, channel });

    return res.json(servicesQuantity);
  }
}

export { ServicesQuantityByEmployeeByYearController };
