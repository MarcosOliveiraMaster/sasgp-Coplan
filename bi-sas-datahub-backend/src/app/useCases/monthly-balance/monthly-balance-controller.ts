import { Request, Response } from "express";
import { MonthlyBalanceUseCase } from "./monthly-balance-use-case";

class MonthlyBalanceController {
  constructor (
    private monthlyBalanceUseCase: MonthlyBalanceUseCase
  ) {}

  async handler(req: Request, res: Response) {
    const result = await this.monthlyBalanceUseCase.execute();
    return res.json(result);
  }
}

export {MonthlyBalanceController};