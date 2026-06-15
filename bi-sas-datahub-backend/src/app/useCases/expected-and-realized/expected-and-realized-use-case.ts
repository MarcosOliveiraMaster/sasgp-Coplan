import { CustoCategoria } from "@prisma/client";
import { CustoRepository } from "../../repositories/implementations/custo-repository";

class ExpectedAndRealizedUseCase {
  constructor(
    private custoRepository: CustoRepository
  ) {}

  async execute(category?: CustoCategoria) {
    const expectedAndRealized = await this.custoRepository.getExpectedAndRealized(category);
    return {
      previsto: expectedAndRealized.map(obj => obj.expected),
      realizado: expectedAndRealized.map(obj => obj.realized)
    };;
  }
}

export {ExpectedAndRealizedUseCase};