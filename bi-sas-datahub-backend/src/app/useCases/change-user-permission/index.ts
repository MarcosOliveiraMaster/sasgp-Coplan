import { UsersRepository } from '../../repositories/implementations/users-repository';
import { ChangeUserPermissionController } from './change-user-permission-controller';
import { ChangeUserPermissionUseCase } from './change-user-permission-use-case';

const usersRepository = new UsersRepository();
const changeUserPermissionUseCase = new ChangeUserPermissionUseCase(usersRepository);
const changeUserPermissionController = new ChangeUserPermissionController(changeUserPermissionUseCase);

export { changeUserPermissionController };
