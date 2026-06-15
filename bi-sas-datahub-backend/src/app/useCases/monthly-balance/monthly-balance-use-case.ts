import { CustoRepository } from "../../repositories/implementations/custo-repository";

class MonthlyBalanceUseCase {
  constructor (
    private custoRepository: CustoRepository
  ) {}

  async execute() {
    const monthlyBalance = await this.custoRepository.getBalanceMonthly();
    const valoresMes = monthlyBalance.map(obj => Number(obj.value.toFixed(2)));
    return {valoresMes};
  }
}

export {MonthlyBalanceUseCase};