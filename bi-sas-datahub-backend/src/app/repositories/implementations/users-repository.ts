import { Usuario } from '@prisma/client';
import { UsuarioBI } from '../../@types/external-db/usuario-bi';
import { IUsersRepository } from '../interfaces/i-users-repository';
import { internalDB } from '../../database/internal-db';
import { clienteMaisDB } from '../../database/cliente-mais-db';

class UsersRepository implements IUsersRepository {
  async findAll(): Promise<Pick<Usuario, 'pessoaID' | 'usuarioID' | 'nomePessoa' | 'permissoes' | 'login' | 'email' | 'dataMudancaSenha' | 'cpfCnpj' | 'ativo'>[] | null> {
    const users = await internalDB.usuario.findMany({
      select: {
        pessoaID: true,
        usuarioID: true,
        nomePessoa: true,
        permissoes: true,
        email: true,
        login: true,
        dataMudancaSenha: true,
        cpfCnpj: true,
        ativo: true,
      },
    });

    return users;
  }

  async findAllActive(): Promise<Pick<Usuario, 'pessoaID' | 'usuarioID' | 'nomePessoa' | 'permissoes' | 'login' | 'email' | 'dataMudancaSenha' | 'cpfCnpj' | 'ativo'>[] | null> {
    const users = await internalDB.usuario.findMany({
      select: {
        pessoaID: true,
        usuarioID: true,
        nomePessoa: true,
        permissoes: true,
        email: true,
        login: true,
        dataMudancaSenha: true,
        cpfCnpj: true,
        ativo: true,
      },
    });

    return users;
  }


  async findByID(userID: number | string): Promise<Usuario | null> {
    const user = await internalDB.usuario.findUnique({
      where: { pessoaID: userID.toString() },
    });

    return user;
  }

  async findUserByLogin(login: string): Promise<Usuario | null> {
    const user = await internalDB.usuario.findUnique({
      where: {
        login,
        ativo: true
      },
    });

    return user;
  }

  async createWithoutId(user: UsuarioBI) : Promise<Usuario> {
    const createdUser = await internalDB.usuario.upsert({
      where: { login: user.usuario_login },

      create: {
        ativo: user.usuario_atend_status === 1,
        dataMudancaSenha: user.usuario_troca_senha_data,
        login: user.usuario_login,
        senha: user.usuario_senha,
        permissoes: user.cargo ?? 'D',
        usuarioID: user.usuario_id,
        cpfCnpj: user.pessoa_cpf_cnpj,
        email: user.pessoa_email,
        nomePessoa: user.pessoa_razao_social,

      },

      update: {
        ativo: user.usuario_atend_status === 1,
        dataMudancaSenha: user.usuario_troca_senha_data,
        login: user.usuario_login,
        senha: user.usuario_senha,
        cpfCnpj: user.pessoa_cpf_cnpj,
        email: user.pessoa_email,
        nomePessoa: user.pessoa_razao_social,
      },
    });

    return createdUser;
  }

  async create(user: UsuarioBI): Promise<Usuario | null> {
    const createdUser = await internalDB.usuario.upsert({
      where: { login: user.usuario_login },

      create: {
        pessoaID: user.pessoa_id?.toString(),
        ativo: user.usuario_atend_status === 1,
        dataMudancaSenha: user.usuario_troca_senha_data,
        login: user.usuario_login,
        senha: user.usuario_senha,
        permissoes: user.cargo ?? 'D',
        usuarioID: user.usuario_id,
        cpfCnpj: user.pessoa_cpf_cnpj,
        email: user.pessoa_email,
        nomePessoa: user.pessoa_razao_social,

      },

      update: {
        dataMudancaSenha: user.usuario_troca_senha_data,
        ativo: user.usuario_atend_status === 1,
        login: user.usuario_login,
        senha: user.usuario_senha,
        cpfCnpj: user.pessoa_cpf_cnpj,
        email: user.pessoa_email,
        nomePessoa: user.pessoa_razao_social,
      },
    });

    return createdUser;
  }

  async changePermission(userID: string, newPermission: string): Promise<Usuario | null> {
    const user = await internalDB.usuario.update({
      data: {
        permissoes: newPermission,
      },

      where: { pessoaID: userID.toString() },
    });

    return user;
  }

  async getBIUser(cpf: string): Promise<UsuarioBI | null> {
    const query = clienteMaisDB.table('central.usuario')
      .innerJoin('central.pessoa', 'central.pessoa.pessoa_id', 'central.usuario.pessoa_id')
      .innerJoin('atendimento.usuario_atendimento', 'atendimento.usuario_atendimento.usuario_id', 'central.usuario.usuario_id')
      .where('central.pessoa.pessoa_cpf_cnpj', cpf)
      .first();

    const result = await query;
    return result as unknown as UsuarioBI | null;
  }
}

export { UsersRepository };
