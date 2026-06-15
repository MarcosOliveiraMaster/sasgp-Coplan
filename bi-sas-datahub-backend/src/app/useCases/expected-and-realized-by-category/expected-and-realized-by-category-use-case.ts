import { Custo } from "@prisma/client";
import { CustoRepository } from "../../repositories/implementations/custo-repository";

class ExpectedAndRealizedByCategoryUseCase {
  constructor(
    private custoRepository: CustoRepository
  ) {}

  private filterType(costs: Custo[]) {
    const realized = costs.filter(obj => obj.tipo == 'REALIZADO').map(obj => obj.valor);
    return {
      previsto: costs.filter(obj => obj.tipo == 'PREVISTO').map(obj => obj.valor),
      realizado: realized.concat(Array(12 - realized.length).fill(0))
    };
  }

  async execute() {
    const [
      travels,
      payments,
      others
    ] = await Promise.all([
      this.custoRepository.getCosts({categoria: 'VIAGEM'}),
      this.custoRepository.getCosts({categoria: 'FOLHA'}),
      this.custoRepository.getCosts({categoria: 'DEMAIS'})
    ]);

    const viagens = this.filterType(travels);
    const folha = this.filterType(payments);
    const outrosGastos = this.filterType(others);

    return {
      viagens,
      folha,
      outrosGastos
    };
  }
}

export {ExpectedAndRealizedByCategoryUseCase};