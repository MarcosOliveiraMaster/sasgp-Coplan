import { DevsRepository } from '../../repositories/implementations/devs-repository';
import { TramiteRepository } from '../../repositories/implementations/tramites-repository';
import { DevOsDetailsController } from './DevOsDetailsController';
import { DevOsDetailsUseCase } from './DevOsDetailsUseCase';

const devsRepository = new DevsRepository();
const tramiteRepository = new TramiteRepository();

const devOsDetailsUseCase = new DevOsDetailsUseCase(devsRepository, tramiteRepository);
const devOsDetailsController = new DevOsDetailsController(devOsDetailsUseCase);

export { devOsDetailsController };
