import md5 from 'md5';
import { UsuarioBI } from '../../@types/external-db/usuario-bi';
import { UsersRepository } from '../../repositories/implementations/users-repository';
import { NewUserDTO } from './new-user-dto';
import { ExistentUserError } from '../../@types/errors/existent-user-error';
import { UserNotFoundError } from '../../@types/errors/user-not-found-error';

class NewUserUseCase {
  constructor(
    private userRepository: UsersRepository
  ) {}

  async integrateUser(data: NewUserDTO) {
    const clienteMaisUser = await this.userRepository.getBIUser(data.cpf);

    if (!clienteMaisUser) {
      throw new UserNotFoundError('Usuário não encontrado no banco do cliente+');
    }

    const createdUser = await this.userRepository.create(clienteMaisUser);

    return createdUser;
  }

  async createUser(data: NewUserDTO) {
    const userExists = !!(await this.userRepository.findUserByLogin(data.cpf));

    if (userExists) {
      throw new ExistentUserError('Usuário já existe');
    }

    const password = md5(data.senha as string);

    const usuarioBI: UsuarioBI = {
      pessoa_razao_social: data.nome as string,
      pessoa_cpf_cnpj: data.cpf,
      pessoa_email: data.email as string,
      usuario_login: data.cpf,
      usuario_senha: password,
      cargo: data.cargo,
      usuario_atend_status: 1
    };

    const createdUser = await this.userRepository.createWithoutId(usuarioBI);
    return createdUser;
  }
}

export {NewUserUseCase};
