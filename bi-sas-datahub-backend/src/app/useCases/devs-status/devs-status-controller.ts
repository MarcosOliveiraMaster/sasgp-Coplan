import { Request, Response } from "express";
import { DevsStatusUseCase } from "./devs-status-use-case";

class DevsStatusController {
  constructor (
    private devsStatusUseCase: DevsStatusUseCase
  ) {}

  async handle(req: Request, res: Response) {
    const { product } = req.query;
    const devsStatus = await this.devsStatusUseCase.execute(Number(product));
    return res.json(devsStatus);
  }
}

export {DevsStatusController};
