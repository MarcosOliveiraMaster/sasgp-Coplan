import { CustoRepository } from "../../repositories/implementations/custo-repository";
import { MonthlyBalanceController } from "./monthly-balance-controller";
import { MonthlyBalanceUseCase } from "./monthly-balance-use-case";

const custoRepository = new CustoRepository();
const monthlyBalanceUseCase = new MonthlyBalanceUseCase(custoRepository);
const monthlyBalanceController = new MonthlyBalanceController(monthlyBalanceUseCase);

export {monthlyBalanceController};