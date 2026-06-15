import { ServiceRepository } from '../../repositories/implementations/service-repository';
import { NewVsFinishedController } from './new-vs-finished-controller';
import { NewVsFinishedUseCase } from './new-vs-finished-use-case';

const serviceInfoRepository = new ServiceRepository();
const newVsFinishedUseCase = new NewVsFinishedUseCase(serviceInfoRepository);
const newVsFinishedController = new NewVsFinishedController(newVsFinishedUseCase);

export { newVsFinishedController };
