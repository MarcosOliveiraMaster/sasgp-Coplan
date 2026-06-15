import { CustoRepository } from "../../repositories/implementations/custo-repository";
import { ExpectedAndRealizedController } from "./expected-and-realized-controller";
import { ExpectedAndRealizedUseCase } from "./expected-and-realized-use-case";

const custoRepository = new CustoRepository();
const expectedAndRealizedUseCase = new ExpectedAndRealizedUseCase(custoRepository);
const expectedAndRealizedController = new ExpectedAndRealizedController(expectedAndRealizedUseCase);

export {expectedAndRealizedController};