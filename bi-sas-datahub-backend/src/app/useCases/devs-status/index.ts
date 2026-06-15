import { DevsRepository } from "../../repositories/implementations/devs-repository";
import { TramiteRepository } from "../../repositories/implementations/tramites-repository";
import { DevsStatusController } from "./devs-status-controller";
import { DevsStatusUseCase } from "./devs-status-use-case";

const devRepository = new DevsRepository();
const tramiteRepository = new TramiteRepository();

const useCase = new DevsStatusUseCase(devRepository, tramiteRepository);
const devsStatusController = new DevsStatusController(useCase);

export {devsStatusController};
