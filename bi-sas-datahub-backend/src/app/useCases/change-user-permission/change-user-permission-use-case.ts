import { ValidationError } from '../../@types/errors/validation-error';
import { IUsersRepository } from '../../repositories/interfaces/i-users-repository';
import { ChangeUserPermissionDTO } from './change-user-permission-dto';

class ChangeUserPermissionUseCase {
  constructor(
    private usersRepository: IUsersRepository,
  ) {}

  async execute(data: ChangeUserPermissionDTO) {
    const user = await this.usersRepository.findByID(data.personID);

    if (!user) {
      throw new ValidationError('O usuário informado é inválido.');
    }

    const changedUser = await this.usersRepository.changePermission(data.personID.toString(), data.permission);

    return changedUser;
  }
}

export { ChangeUserPermissionUseCase };
