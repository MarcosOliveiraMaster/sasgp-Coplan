import { AuthenticationError } from '../../@types/errors/authentication-error';
import { IUsersRepository } from '../../repositories/interfaces/i-users-repository';
import { LoginDTO } from './login-dto';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import md5 from 'md5';

dotenv.config();


class LoginUseCase {
  constructor(
    private usersRepository: IUsersRepository,
  ) {}

  async execute(loginDTO: LoginDTO) {
    const user = await this.usersRepository.findUserByLogin(loginDTO.login);

    if ( (!user) || (user.senha != md5(loginDTO.password)) ) {
      throw new AuthenticationError();
    }

    const { JWT_SECRET } = process.env;

    const token = jwt.sign({ userID: user.pessoaID, permission: user.permissoes }, JWT_SECRET as string);

    return {
      token,
      login: user.login,
      email: user.email,
      name: user.nomePessoa,
    };

  }
}

export { LoginUseCase };
