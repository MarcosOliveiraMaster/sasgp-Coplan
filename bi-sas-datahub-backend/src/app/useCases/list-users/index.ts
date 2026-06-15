import { UsersRepository } from '../../repositories/implementations/users-repository';
import { ListUsersController } from './list-users-controller';
import { ListUsersUseCse } from './list-users-use-case';

const usersRepository = new UsersRepository();
const listUsersUseCase = new ListUsersUseCse(usersRepository);
const listUsersController = new ListUsersController(listUsersUseCase);

export { listUsersController };
