import { CustoRepository } from "../../repositories/implementations/custo-repository";
import { CustoController } from "./custos-controller";
import { CustosUseCases } from "./custos-use-cases";

const custosRepository = new CustoRepository();
const custosUseCases = new CustosUseCases(custosRepository);
const custosController = new CustoController(custosUseCases);

export {custosController};