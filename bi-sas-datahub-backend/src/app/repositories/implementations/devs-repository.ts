/* eslint-disable @typescript-eslint/no-explicit-any */

import { Devs } from '@prisma/client';
import { DevsCoplan } from '../../@types/external-db/devs-coplan';
import { internalDB } from '../../database/internal-db';
import { internalDB_v2 } from '../../database/internal-db-v2';
import { DevOsQuantityByMonth } from '../../@types/internal-db/dev-os-quantity-by-month';
import { DevDetails } from '../../@types/internal-db/dev-details';
import { IDevRepository } from '../interfaces/i-devs-repository';
import { PlannedTime } from '../../@types/internal-db/time_by_dev';

class DevsRepository implements IDevRepository {
  private getCustomDateFilter(field: string, initialDate: string, finalDate: string): string {
    return `${field} between to_date('${initialDate}', 'yyyy-mm-dd') and to_date('${finalDate}', 'yyyy-mm-dd')`;

  }

  private getBacklogDevQuery() {
    const raw = `
      (select min(t.data_tramite) data_backlog_dev, t.service_info_id
      from tramite t
      where t.tramite_acao = 'DESENVOLVIMENTO'
      group by t.service_info_id) backlog_dev
    `;

    return internalDB_v2.raw(raw);
  }

  private getFimDevQuery() {
    const raw = `
      (select distinct on (t.service_info_id)
        t.service_info_id,
        t.data_tramite as data_fim
      from tramite t
      where (t.service_info_id, t.data_tramite) in (
        select t2.service_info_id, max(t2.data_tramite)
        from tramite t2
        where t2.tramite_acao_codigo in (19, 20, 21)
        group by t2.service_info_id
      ) and t.tramite_acao_codigo = 20) fim_dev
    `;

    return internalDB_v2.raw(raw);
  }

  private getInicioDevQuery() {
    const raw = `
      (select min(t.data_tramite) data_inicio_dev, t.service_info_id
      from tramite t
      where t.tramite_acao = 'DES_INICIADO'
      group by t.service_info_id) inicio_dev
    `;

    return internalDB_v2.raw(raw);
  }

  async getAll(): Promise<Devs[] | null> {
    const devs = await internalDB.devs.findMany({
      where: {
        ativo: true
      }
    });

    return devs;
  }

  async getDevOsQuantityByMonth(year?: number, product?: number, initialDate?: string, finalDate?: string, status?: number): Promise<DevOsQuantityByMonth[] | null> {
    const query = internalDB_v2.table('services_info')
      .select(internalDB_v2.raw(`
        distinct on (services_info.id, dev)
        services_info.id as id,
        devs.usuario_id as dev,
        fim_dev.data_fim
      `))
      .innerJoin('devs', 'devs.usuario_id', 'services_info.desenvolvimento_por')
      .innerJoin(this.getFimDevQuery(), internalDB_v2.raw('services_info.id = fim_dev.service_info_id'));

    if (year) {
      query.whereRaw(`date_part('year', fim_dev.data_fim) = ${year}`);
    }

    if (product) {
      query.whereRaw(`services_info.produto_id = ${product}`);
    }

    if (status) {
      query.whereRaw(`services_info.situacao_atendimento_id = ${status}`);
    }

    if (initialDate && finalDate) {
      query.whereRaw(this.getCustomDateFilter('fim_dev.data_fim', initialDate, finalDate));
    }

    const outer_query = internalDB_v2.select([
      internalDB_v2.raw('count(*) as quantity'),
      'dev',
      internalDB_v2.raw('date_trunc(\'month\', data_fim) as date')
    ])
      .from(query.as('innerq'))
      .groupByRaw('dev, date')
      .orderByRaw('1 desc');

    const result = await outer_query;

    return result as unknown as DevOsQuantityByMonth[];
  }

  async getDevOsTimeByMonth(year?: number, product?: number, initialDate?: string, finalDate?: string, status?: number): Promise<DevOsQuantityByMonth[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('round(avg(extract(epoch from data_fim - data_inicio_dev) / (60 * 60))) as time'),
        internalDB_v2.raw('devs.usuario_id as dev'),
        internalDB_v2.raw('date_trunc(\'month\', data_fim) as date'),
      ])
      .innerJoin('devs', 'devs.usuario_id', 'services_info.desenvolvimento_por')
      .innerJoin(this.getFimDevQuery(), internalDB_v2.raw('fim_dev.service_info_id = services_info.id'))
      .innerJoin(this.getInicioDevQuery(), internalDB_v2.raw('services_info.id = inicio_dev.service_info_id'))
      .groupByRaw('dev, date')
      .orderByRaw('1 desc');

    if (year) {
      query.whereRaw(`date_part('year', fim_dev.data_fim) = ${year}`);
    }

    if (product) {
      query.whereRaw(`services_info.produto_id = ${product}`);
    }

    if (status) {
      query.whereRaw(`services_info.situacao_atendimento_id = ${status}`);
    }

    if (initialDate && finalDate) {
      query.whereRaw(this.getCustomDateFilter('fim_dev.data_fim', initialDate, finalDate));
    }

    const result = await query;

    return result;
  }

  async getDevOsDetails(devID: number, page: number, limit: number, status?: string, initialDate?: string, finalDate?: string, product?: number, search?: string): Promise<DevDetails[] | null> {
    const startDevRaw = `
      (select min(t.data_tramite) data_inicio_dev, t.service_info_id
      from tramite t
      where t.tramite_acao = 'DES_INICIADO'
      group by t.service_info_id) inicio_dev
    `;

    const devBacklogRaw = `
      (select min(t.data_tramite) data_backlog_dev, t.service_info_id
      from tramite t
      where t.tramite_acao = 'DESENVOLVIMENTO'
      group by t.service_info_id) backlog_dev
    `;

    let situacoes: number[] = [];

    switch (status?.toLowerCase()) {
    case 'finalizado':
      situacoes = [5, 6, 7, 8, 9, 10, 12, 14, 19];
      break;
    case 'desenvolvendo':
      situacoes = [4, 15, 23];
      break;
    case 'paralisado':
      situacoes = [17];
      break;
    case 'backlog':
      situacoes = [5, 6, 7, 8, 9, 10, 12, 14, 19, 4, 15, 23, 17];
      break;
    }

    const mainQuery = internalDB_v2.table('services_planning')
      .select(
        internalDB_v2.raw(`
          distinct on (services_info.id)
          services_info.id,
          services_info.data_atendimento,
          services_info.descricao,
          services_info.situacao_atendimento_id as status,
          sum(services_planning.tempo_planejamento) over(partition by services_info.id) tempo_planejamento,
          inicio_dev.data_inicio_dev::timestamptz,
          backlog_dev.data_backlog_dev::timestamptz
        `)
      )
      .rightJoin('services_info', 'services_info.id', 'services_planning.atendimento_id')
      .innerJoin(this.getFimDevQuery(), internalDB_v2.raw('services_info.id = fim_dev.service_info_id'))
      .innerJoin('devs', 'devs.usuario_id', 'services_info.desenvolvimento_por')
      .leftJoin(internalDB_v2.raw(startDevRaw), internalDB_v2.raw('services_info.id = inicio_dev.service_info_id'))
      .leftJoin(internalDB_v2.raw(devBacklogRaw), internalDB_v2.raw('services_info.id = backlog_dev.service_info_id'))
      .where('services_info.desenvolvimento_por', devID)
      .orderByRaw('services_info.id desc, services_info.data_atendimento desc');


    if (initialDate && finalDate) {
      mainQuery.whereRaw(internalDB_v2.raw(`fim_dev.data_fim::date between to_date('${initialDate}', 'yyyy-mm-dd') and to_date('${finalDate}', 'yyyy-mm-dd')`));
    }

    if (product) {
      mainQuery.where('services_info.produto_id', product);
    }

    if (search) {
      mainQuery.whereRaw('services_info.id like ? || \'%\'', [search]);
    }

    if (status && situacoes) {
      if (status != 'backlog') {
        mainQuery.whereIn('services_info.situacao_atendimento_id', situacoes);
      } else {
        mainQuery.whereNotIn('services_info.situacao_atendimento_id', situacoes);
      }
    }

    const query = internalDB_v2.select([
      'main.id',
      'main.data_atendimento',
      'main.descricao',
      'main.status',
      'main.tempo_planejamento',
      internalDB_v2.raw('row_number() over(order by main.data_atendimento desc, main.id) row'),
      internalDB_v2.raw('count(1) over() total'),
      internalDB_v2.raw('main.data_inicio_dev::timestamptz'),
      internalDB_v2.raw('main.data_backlog_dev::timestamptz')
    ])
      .from(mainQuery.as('main'));

    const initialRow = ( ( page - 1 ) * limit ) + 1;
    const finalRow = page * limit;
    const paginationQuery = internalDB_v2.select(internalDB_v2.raw('*'))
      .from(query.as('q'))
      .whereRaw(`q.row between ${initialRow} and ${finalRow}`);

    const result = await paginationQuery;

    return result as unknown as DevDetails[];
  }

  async getTotalPlannedTime(devId: number, initialDate?: string, finalDate?: string, product?: number | string): Promise<any> {
    const query = internalDB_v2.table('services_planning')
      .select([internalDB_v2.raw('sum(services_planning.tempo_planejamento)')])
      .innerJoin('services_info', 'services_info.id', 'services_planning.atendimento_id')
      .innerJoin(this.getBacklogDevQuery(), internalDB_v2.raw('services_info.id = backlog_dev.service_info_id'))
      .where('services_planning.dev_id', devId)
      .first();

    if (initialDate && finalDate) {
      query.whereRaw(this.getCustomDateFilter('services_info.data_atendimento', initialDate, finalDate));
    }

    if (product) {
      query.where('services_info.produto_id', product);
    }

    const result = await query;
    return result.sum;
  }

  async getDevServiceIds(devId: number, initialDate?: string, finalDate?: string, product?: number | string): Promise<any> {
    const query = internalDB_v2.table('services_planning')
      .select([internalDB_v2.raw('distinct services_info.id')])
      .innerJoin('services_info', 'services_info.id', 'services_planning.atendimento_id')
      .innerJoin(this.getFimDevQuery(), internalDB_v2.raw('services_info.id = fim_dev.service_info_id'))
      .innerJoin(this.getBacklogDevQuery(), internalDB_v2.raw('services_info.id = backlog_dev.service_info_id'))
      .where('services_planning.dev_id', devId);

    if (initialDate && finalDate) {
      query.whereRaw(this.getCustomDateFilter('services_info.data_atendimento', initialDate, finalDate));
    }

    if (product) {
      query.where('services_info.produto_id', product);
    }

    const result = await query;
    return result;
  }

  async getDevQuantityByStatus(devId: number, initialDate?: string, finalDate?: string, product?: number | string): Promise<any> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(*) as quantity'),
        internalDB_v2.raw('services_info.situacao_atendimento_id')
      ])
      .innerJoin(this.getBacklogDevQuery(), internalDB_v2.raw('services_info.id = backlog_dev.service_info_id'))
      .where('services_info.desenvolvimento_por', devId)
      .groupBy('services_info.situacao_atendimento_id');

    if (initialDate && finalDate) {
      query.whereRaw(this.getCustomDateFilter('services_info.data_atendimento', initialDate, finalDate));
    }

    if (product) {
      query.where('services_info.produto_id', product);
    }

    const result = await query;
    return result;
  }

  async getPlannedByDev(status?: number[], product?: number): Promise<PlannedTime[]> {
    const query = internalDB_v2.table('services_planning')
      .select([
        internalDB_v2.raw('sum(services_planning.tempo_planejamento) as planned_time'),
        'devs.usuario_id'
      ])
      .innerJoin('services_info', 'services_info.id', 'services_planning.atendimento_id')
      .innerJoin('devs', 'devs.usuario_id', 'services_info.desenvolvimento_por')
      .where('devs.ativo', true)
      .groupByRaw('devs.usuario_id');

    if (status) {
      query.whereIn('services_info.situacao_atendimento_id', status);
    }

    if (product) {
      query.where('services_info.produto_id', product);
    }

    const result = await query;
    return result;
  }

  async getOngoingByDev(product?: number): Promise<Array<{usuario_id: number, id: string}>> {
    const query = internalDB_v2.table('services_info')
      .select('devs.usuario_id', 'services_info.id')
      .innerJoin('devs', 'devs.usuario_id', 'services_info.desenvolvimento_por')
      .where('services_info.situacao_atendimento_id', 4)
      .where('devs.ativo', true);

    if (product) {
      query.where('services_info.produto_id', product);
    }

    const result = await query;
    return result;
  }

  async getDevOSByStatus(status: number, product?: number): Promise<Array<{usuario_id: number, quantity: number}>> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1)::integer as quantity'),
        'devs.usuario_id'
      ])
      .innerJoin('devs', 'devs.usuario_id', 'services_info.desenvolvimento_por')
      .where('services_info.situacao_atendimento_id', status)
      .where('devs.ativo', true)
      .groupByRaw('devs.usuario_id');

    if (product) {
      query.where('services_info.produto_id', product);
    }

    const result = await query;
    return result;
  }

  async create(dev: DevsCoplan): Promise<Devs | null> {
    const insertedDev = await internalDB.devs.upsert({
      where: { pessoaID: dev.pessoa_id },

      create: {
        pessoaID: dev.pessoa_id,
        usuarioID: dev.usuario_id,
        cpfCnpj: dev.pessoa_cpf_cnpj,
        nome: dev.pessoa_razao_social,
        email: dev.pessoa_email,
        pessoaCodigo: dev.pessoa_codigo,
        ativo: dev.usuario_atend_status === 1
      },

      update: {
        usuarioID: dev.usuario_id,
        cpfCnpj: dev.pessoa_cpf_cnpj,
        nome: dev.pessoa_razao_social,
        email: dev.pessoa_email,
        pessoaCodigo: dev.pessoa_codigo,
        ativo: dev.usuario_atend_status === 1
      },
    });

    return insertedDev;
  }
}

export { DevsRepository };
