import { Usuario } from '@prisma/client';
import { UsuarioBI } from '../../@types/external-db/usuario-bi';

interface IUsersRepository {
  findAllActive(): Promise<Pick<Usuario, 'pessoaID' | 'usuarioID' | 'nomePessoa' | 'permissoes' | 'login' | 'email' | 'dataMudancaSenha' | 'cpfCnpj' | 'ativo'>[] | null>
  findAll(): Promise<Pick<Usuario, 'pessoaID' | 'usuarioID' | 'nomePessoa' | 'permissoes' | 'login' | 'email' | 'dataMudancaSenha' | 'cpfCnpj' | 'ativo'>[] | null>
  findByID(userID: number): Promise<Usuario | null>
  findUserByLogin(login: string): Promise<Usuario | null>
  createWithoutId(user: UsuarioBI) : Promise<Usuario>
  create(user: UsuarioBI): Promise<Usuario | null>
  changePermission(userID: string, newPermission: string): Promise<Usuario | null>
  getBIUser(cpf: string): Promise<UsuarioBI | null>
}

export { IUsersRepository };
