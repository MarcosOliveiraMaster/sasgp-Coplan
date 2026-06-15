import { IUsersRepository } from '../../repositories/interfaces/i-users-repository';

class ListUsersUseCse {
  constructor(
    private usersRepository: IUsersRepository,
  ) {}

  async execute() {
    const users = await this.usersRepository.findAllActive();

    return users;
  }
}

export { ListUsersUseCse };
