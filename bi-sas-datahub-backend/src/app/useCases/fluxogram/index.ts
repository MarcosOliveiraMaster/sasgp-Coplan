import { ServiceRepository } from "../../repositories/implementations/service-repository";
import { FluxogramController } from "./fluxogram-controller";
import { FluxogramUseCase } from "./fluxogram-use-case";

const serviceRepository = new ServiceRepository();
const fluxogramUseCase = new FluxogramUseCase(serviceRepository);
const fluxogramController = new FluxogramController(fluxogramUseCase);

export {fluxogramController};