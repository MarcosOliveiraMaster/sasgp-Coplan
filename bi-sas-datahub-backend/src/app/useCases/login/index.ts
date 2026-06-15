import { UsersRepository } from '../../repositories/implementations/users-repository';
import { LoginController } from './login-controller';
import { LoginUseCase } from './login-use-case';

const usersRepository = new UsersRepository();

const loginUseCase = new LoginUseCase(usersRepository);
const loginController = new LoginController(loginUseCase);

export { loginController };
