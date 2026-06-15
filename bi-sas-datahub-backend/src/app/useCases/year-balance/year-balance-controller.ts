import { Request, Response } from "express";
import { YearBalanceUseCase } from "./year-balance-use-case";

class YearBalanceController {
  constructor (
    private yearBalanceUseCase: YearBalanceUseCase
  ) {}

  async handler(req: Request, res: Response) {
    const balance = await this.yearBalanceUseCase.execute();
    return res.json(balance);
  }
}

export {YearBalanceController};