import { Custo } from "@prisma/client";
import { Cost, ICustoRepository } from "../../repositories/interfaces/i-custo-repository";

class CustosUseCases {
  constructor (
    private custoRepository: ICustoRepository
  ) {}

  async createCustos(costs: Cost[]) {
    const createdRegisters = await this.custoRepository.create(costs);
    return createdRegisters;
  }

  async updateCusto(cost: Partial<Custo>) {
    const updatedCost = await this.custoRepository.update(cost);
    return updatedCost;
  }

  async deleteCusto(id: number) {
    const deletedCost = await this.custoRepository.delete(id);
    return deletedCost;
  }

  async getCustos(filters?: Partial<Cost>) {
    const costs = await this.custoRepository.getCosts(filters);
    return costs;
  }
}

export {CustosUseCases};