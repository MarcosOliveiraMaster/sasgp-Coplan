import { DevsRepository } from '../../repositories/implementations/devs-repository';
import { DevsOsQuantityController } from './DevsOsQuantityController';
import { DevsOsQuantityUseCase } from './DevsOsQuantityUseCase';

const devsRepository = new DevsRepository();
const devsOsQuantityUseCase = new DevsOsQuantityUseCase(devsRepository);
const devsOsQuantityController = new DevsOsQuantityController(devsOsQuantityUseCase);

export { devsOsQuantityController };
