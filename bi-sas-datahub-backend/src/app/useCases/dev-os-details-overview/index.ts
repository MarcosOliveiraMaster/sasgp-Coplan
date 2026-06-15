import { DevsRepository } from "../../repositories/implementations/devs-repository";
import { TramiteRepository } from "../../repositories/implementations/tramites-repository";
import { DevOverviewController } from "./dev-overview-controller";
import { DevOverviewUseCase } from "./dev-overview-use-case";

const devsRepository = new DevsRepository();
const tramiteRepository = new TramiteRepository();

const devOverviewUseCase = new DevOverviewUseCase(devsRepository, tramiteRepository);
const devOverviewController = new DevOverviewController(devOverviewUseCase);

export {devOverviewController};