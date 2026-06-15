import { CustoRepository } from "../../repositories/implementations/custo-repository";
import { ExpectedAndRealizedByCategoryController } from "./expected-and-realized-by-category-controller";
import { ExpectedAndRealizedByCategoryUseCase } from "./expected-and-realized-by-category-use-case";

const custoRepository = new CustoRepository();
const expectedAndRealizedByCategoryUseCase = new ExpectedAndRealizedByCategoryUseCase(custoRepository);
const expectedAndRealizedByCategoryController = new ExpectedAndRealizedByCategoryController(expectedAndRealizedByCategoryUseCase);

export {expectedAndRealizedByCategoryController};