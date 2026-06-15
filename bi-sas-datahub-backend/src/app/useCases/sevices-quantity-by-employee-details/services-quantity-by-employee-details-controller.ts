import { Request, Response } from 'express';
import { ServicesQuantityByEmployeeDetailsUseCase } from './services-quantity-by-employee-details-use-case';
import { servicesQuantityByEmployeeByYearValidator } from '../../schemas/services-quantity-by-employee-by-year-schema';
import { SchemaValidationError } from '../../@types/errors/schema-validation-error';

class ServicesQuantityByEmployeeDetailsController {
  constructor(
    private servicesQuantityByEmployeeDetailsUseCase: ServicesQuantityByEmployeeDetailsUseCase,
  ) { }

  async handler(req: Request, res: Response) {
    const { userID } = req.params;
    const { year, channel, product } = req.query;

    await servicesQuantityByEmployeeByYearValidator.parseAsync({ year }).catch(err => {
      throw new SchemaValidationError(err.errors[0].message);
    });

    const servicesQuantityByMonth = await this.servicesQuantityByEmployeeDetailsUseCase.execute({ userID, year, channel, product });

    return res.json(servicesQuantityByMonth);
  }
}

export { ServicesQuantityByEmployeeDetailsController };
