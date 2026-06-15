import { UsersRepository } from "../../repositories/implementations/users-repository";
import { NewUserController } from "./new-user-controller";
import { NewUserUseCase } from "./new-user-use-case";

const usersRepository = new UsersRepository();
const newUserUseCase = new NewUserUseCase(usersRepository);
const newUserController = new NewUserController(newUserUseCase);

export {newUserController};