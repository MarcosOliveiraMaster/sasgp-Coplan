import { Request, Response } from 'express';
import { ListUsersUseCse } from './list-users-use-case';

class ListUsersController {
  constructor(
    private listUsersUseCase: ListUsersUseCse,
  ) {}

  async handler(req: Request, res: Response): Promise<Response> {
    const users = await this.listUsersUseCase.execute();

    return res.status(200).json(users);
  }
}

export { ListUsersController };
