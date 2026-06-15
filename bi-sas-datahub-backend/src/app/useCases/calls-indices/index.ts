import { LigacaoRepository } from "../../repositories/implementations/ligacao-repository";
import { CallsIndicesUseCase } from "./calls-indices-use-case";
import { CallsIndicesController } from "./calls-indices-controller";

const ligacaoRepository = new LigacaoRepository();
const callsIndicesUseCase = new CallsIndicesUseCase(ligacaoRepository);
const callsIndicesController = new CallsIndicesController(callsIndicesUseCase);

export {callsIndicesController};