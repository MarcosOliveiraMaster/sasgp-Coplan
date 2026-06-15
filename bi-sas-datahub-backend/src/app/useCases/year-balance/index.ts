import { CustoRepository } from "../../repositories/implementations/custo-repository";
import { YearBalanceController } from "./year-balance-controller";
import { YearBalanceUseCase } from "./year-balance-use-case";

const custoRepository = new CustoRepository();
const yearBalanceUseCase = new YearBalanceUseCase(custoRepository);
const yearBalanceController = new YearBalanceController(yearBalanceUseCase);

export {yearBalanceController};