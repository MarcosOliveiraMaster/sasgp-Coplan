import { ServiceRepository } from "../../repositories/implementations/service-repository";
import { ClientServicesIndicesController } from "./client-services-indices-controller";
import { ClientServicesIndicesUseCase } from "./client-services-indices-use-case";

const serviceRepository = new ServiceRepository();

const clientServicesIndicesUseCase = new ClientServicesIndicesUseCase(serviceRepository);
const clientServiceIndicesController = new ClientServicesIndicesController(clientServicesIndicesUseCase);

export {clientServiceIndicesController};