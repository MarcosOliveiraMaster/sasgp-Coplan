import { Request, Response } from "express";
import { categoryQueryValidator } from "../../schemas/custos-validator";
import { SchemaValidationError } from "../../@types/errors/schema-validation-error";
import { ExpectedAndRealizedUseCase } from "./expected-and-realized-use-case";
import { CustoCategoria } from "@prisma/client";

class ExpectedAndRealizedController {
  constructor (
    private expectedAndRealizedUseCase: ExpectedAndRealizedUseCase
  ) {}

  async handler(req: Request, res: Response) {
    let category: CustoCategoria | undefined;
    if (req.query.category) {
      category = await categoryQueryValidator.parseAsync(req.query.category).catch(e => {
        throw new SchemaValidationError(e.errors[0].message);
      });
    }

    const expectedAndRealized = await this.expectedAndRealizedUseCase.execute(category);
    return res.json(expectedAndRealized);
  }
}

export {ExpectedAndRealizedController};