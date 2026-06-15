import { CustoRepository } from "../../repositories/implementations/custo-repository";
import { ICustoRepository } from "../../repositories/interfaces/i-custo-repository";

class YearBalanceUseCase {
  constructor (
    private custoRepository: CustoRepository
  ) {}

  async execute() {
    const [totalPredicted, totalSpent] = await Promise.all([
      this.custoRepository.getTotalOfType('PREVISTO'),
      this.custoRepository.getTotalOfType('REALIZADO')
    ]);

    const balance = totalPredicted - totalSpent;

    return {
      totalPrevisto: Number(totalPredicted.toFixed(2)),
      totalRealizado: Number(totalSpent.toFixed(2)),
      saldoAtual: Number(balance.toFixed(2))
    };
  }
}

export {YearBalanceUseCase};