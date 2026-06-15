/* eslint-disable @typescript-eslint/no-explicit-any */

import { EmployeesClientemaisType } from '../../@types/external-db/employees-clientemais';
import { internalDB } from '../../database/internal-db';
import { internalDB_v2 } from '../../database/internal-db-v2';
import { IEmployeesClientemaisRepository } from '../interfaces/i-employees-clientemais-repository';

class EmployeesClienteMaisRepository implements IEmployeesClientemaisRepository {
  async create(employeeInfo: EmployeesClientemaisType): Promise<{ usuarioID: number; pessoaID: number | null; pessoaNome: string | null; cpfCnpj: string | null; email: string | null; tipoUsuario: number | null; inativo: boolean | null; } | null> {
    const createdEmployee = await internalDB.employeesClienteMais.upsert({
      where: { usuarioID: employeeInfo.usuario_id },

      create: {
        usuarioID: employeeInfo.usuario_id,
        pessoaID: employeeInfo.pessoa_id,
        pessoaNome: employeeInfo.pessoa_razao_social,
        cpfCnpj: employeeInfo.pessoa_cpf_cnpj,
        email: employeeInfo.pessoa_email,
        tipoUsuario: employeeInfo.usuario_atend_tipo,
        inativo: employeeInfo.usuario_atend_status === 2
      },

      update: {
        pessoaID: employeeInfo.pessoa_id,
        pessoaNome: employeeInfo.pessoa_razao_social,
        cpfCnpj: employeeInfo.pessoa_cpf_cnpj,
        email: employeeInfo.pessoa_email,
        tipoUsuario: employeeInfo.usuario_atend_tipo,
        inativo: employeeInfo.usuario_atend_status === 2
      }
    });

    return createdEmployee;
  }

  async employeesQuantityByType(channel?: string, product?: number, initialDate?: Date, finalDate?: Date): Promise<unknown | null> {
    // channel?: string, product?: number,
    const query = internalDB_v2.table('employees_cliente_mais')
      .select([
        'employees_cliente_mais.tipo_usuario as support',
        internalDB_v2.raw('COUNT(DISTINCT employees_cliente_mais.pessoa_nome) as quantity'),
        internalDB_v2.raw('COUNT(services_info.id) as services')
      ])
      .leftJoin('services_info', 'services_info.nome_atendente', 'employees_cliente_mais.pessoa_nome')
      .groupBy('employees_cliente_mais.tipo_usuario');

    if (initialDate && finalDate) {
      query.whereBetween('services_info.data_atendimento', [initialDate, finalDate]);
    }
    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result;
  }

  async servicesQuantityByEmployeeByYear(year: number, product: number, channel: string): Promise<unknown | null> {
    const query = internalDB_v2.table('employees_cliente_mais')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        'employees_cliente_mais.usuario_id as id',
        'employees_cliente_mais.pessoa_nome as name'
      ])
      .innerJoin('services_info', 'services_info.vinculado_por', 'employees_cliente_mais.usuario_id')
      .where('employees_cliente_mais.inativo', false)
      .groupBy('employees_cliente_mais.usuario_id', 'employees_cliente_mais.pessoa_nome')
      .orderBy(1, 'desc');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    if (year) {
      query.whereRaw(`date_part('year', services_info.data_atendimento) = ${year}`);
    }

    const result = await query;

    return result;
  }

  async seenServicesByEmployeeByYear(year: number, product: number, channel: string): Promise<any> {
    const query = internalDB_v2.table('tramite')
      .select([
        internalDB_v2.raw('count(1)::integer as quantity'),
        'employees_cliente_mais.pessoa_nome as name',
        'employees_cliente_mais.usuario_id as id'
      ])
      .join('services_info', 'services_info.id', 'tramite.service_info_id')
      .join('employees_cliente_mais', 'employees_cliente_mais.usuario_id', 'tramite.usuario_tramite')
      .where('employees_cliente_mais.inativo', false)
      .whereLike('tramite.mensagem', 'ORDEM DE SERVIÇO VISUALIZADA POR%')
      .whereRaw('services_info.vinculado_por <> tramite.usuario_tramite')
      .groupBy('employees_cliente_mais.pessoa_nome', 'employees_cliente_mais.usuario_id');

    if (channel) {
      query.whereRaw(`lower(services_info.canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`services_info.produto_id = '${product}'`);
    }

    if (year) {
      query.whereRaw(`date_part('year', services_info.data_atendimento) = ${year}`);
    }

    const result = await query;
    return result;
  }

  async servedServicesByEmployeeByYear(year: number, product: number, channel: string): Promise<any> {
    const query = internalDB_v2.table('employees_cliente_mais')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        'employees_cliente_mais.usuario_id as id',
        'employees_cliente_mais.pessoa_nome as name'
      ])
      .innerJoin('services_info', 'services_info.vinculado_por', 'employees_cliente_mais.usuario_id')
      .where('services_info.situacao_atendimento_id', 23)
      .where('employees_cliente_mais.inativo', false)
      .groupBy('employees_cliente_mais.usuario_id', 'employees_cliente_mais.pessoa_nome')
      .orderBy(1, 'desc');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    if (year) {
      query.whereRaw(`date_part('year', services_info.data_atendimento) = ${year}`);
    }

    const result = await query;
    return result;
  }

  async servicesQuantityByEmployeeByMonth(userID: number, year: number, product: number, channel: string): Promise<unknown | null> {
    const query = internalDB_v2.table('employees_cliente_mais')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        'employees_cliente_mais.usuario_id',
        'employees_cliente_mais.pessoa_nome',
        internalDB_v2.raw('date_trunc(\'month\', services_info.data_atendimento) as mes')
      ])
      .innerJoin('services_info', 'services_info.vinculado_por', 'employees_cliente_mais.usuario_id')
      .where('employees_cliente_mais.usuario_id', userID)
      .whereRaw('date_part(\'year\', services_info.data_atendimento) = ?', [year])
      .groupBy('employees_cliente_mais.usuario_id', 'employees_cliente_mais.pessoa_nome', 'mes');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const servicesQuantityByMonth = await query;

    return servicesQuantityByMonth;
  }

  async averageServiceQuantityByEmployeeByYear(userID: number, year: number, product: number, channel: string): Promise<number | null> {
    const query = internalDB_v2.table('employees_cliente_mais')
      .select([
        internalDB_v2.raw('count(1)::float as avg_quantity')
      ])
      .innerJoin('services_info', 'services_info.vinculado_por', 'employees_cliente_mais.usuario_id')
      .where('employees_cliente_mais.usuario_id', userID)
      .whereRaw('date_part(\'year\', services_info.data_atendimento) = ?', [year]);

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const averageQuantity = await query;

    return averageQuantity[0].avg_quantity;
  }

  async averageServiceRateByEmployeeByYear(userID: number, year: number): Promise<number | null> {
    const averageQuantity = await internalDB_v2.table('employees_cliente_mais')
      .select([
        internalDB_v2.raw('avg(services_info.atendimento_nota) as avg_rate')
      ])
      .innerJoin('services_info', 'services_info.vinculado_por', 'employees_cliente_mais.usuario_id')
      .where('employees_cliente_mais.usuario_id', userID)
      .where('services_info.atendimento_nota', '<>', 0)
      .whereRaw('services_info.atendimento_nota is not null')
      .whereRaw('date_part(\'year\', services_info.data_atendimento) = ?', [year]);

    return averageQuantity[0].avg_rate;
  }

  async totalServicesQuantityByEmployeeByYear(userID: number, year: number): Promise<number | null> {
    const totalQuantity = await internalDB_v2.table('employees_cliente_mais')
      .select([
        internalDB_v2.raw('count(1) as total_quantity')
      ])
      .innerJoin('services_info', 'services_info.vinculado_por', 'employees_cliente_mais.usuario_id')
      .where('employees_cliente_mais.usuario_id', userID)
      .whereRaw('date_part(\'year\', services_info.data_atendimento) = ?', [year]);

    return totalQuantity[0].total_quantity;
  }

  async ratedServicesQuantityByEmployeeByYear(userID: number, year: number): Promise<number | null> {
    const totalQuantity = await internalDB_v2.table('employees_cliente_mais')
      .select([
        internalDB_v2.raw('count(1) as rated_quantity')
      ])
      .innerJoin('services_info', 'services_info.vinculado_por', 'employees_cliente_mais.usuario_id')
      .where('employees_cliente_mais.usuario_id', userID)
      .where('services_info.atendimento_nota', '<>', 0)
      .whereRaw('services_info.atendimento_nota is not null')
      .whereRaw('date_part(\'year\', services_info.data_atendimento) = ?', [year]);

    return totalQuantity[0].rated_quantity;
  }

  async averageServicesTimeByEmployeeByYear(userID: number, year: number): Promise<number | null> {
    const averageTime = await internalDB_v2.table('employees_cliente_mais')
      .select([
        internalDB_v2.raw('avg(services_info.tempo_atendimento::float) / 60 as avg_time')
      ])
      .innerJoin('services_info', 'services_info.vinculado_por', 'employees_cliente_mais.usuario_id')
      .where('employees_cliente_mais.usuario_id', userID)
      .whereRaw('date_part(\'year\', services_info.data_atendimento) = ?', [year])
      .whereRaw('services_info.tempo_atendimento::float <= 210');

    return averageTime[0].avg_time;
  }
}

export { EmployeesClienteMaisRepository };
