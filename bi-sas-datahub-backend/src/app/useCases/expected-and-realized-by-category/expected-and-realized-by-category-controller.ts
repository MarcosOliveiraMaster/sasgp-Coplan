import { Request, Response } from "express";
import { ExpectedAndRealizedByCategoryUseCase } from "./expected-and-realized-by-category-use-case";

class ExpectedAndRealizedByCategoryController {
  constructor(
    private expectedAndRealizedByCategoryUseCase: ExpectedAndRealizedByCategoryUseCase
  ) {}

  async handler(req: Request, res: Response) {
    const result = await this.expectedAndRealizedByCategoryUseCase.execute();
    res.json(result);
  }
}

export {ExpectedAndRealizedByCategoryController};