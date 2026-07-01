/* eslint-disable @typescript-eslint/no-explicit-any */

import { IServiceRepository } from '../interfaces/i-service-repository';
import { DateGroupBy } from '../../@types/internal-db/data-group-by';
import { internalDB_v2 } from '../../database/internal-db-v2';

class ServiceRepository implements IServiceRepository {
  async getServicesQuantity(finished: boolean, channel?: string, product?: number, initialDate?: string, finalDate?: string): Promise<number | null> {
    const query = internalDB_v2.table('services_info').count();

    if (finished) {
      query.whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19]);

      query.whereRaw(`data_finalizacao_atendimento::date >= to_date('${initialDate}', 'yyyy-mm-dd')`);
      query.whereRaw(`data_finalizacao_atendimento::date <= to_date('${finalDate}', 'yyyy-mm-dd')`);
    }

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    if (initialDate && finalDate && !finished) {
      query.whereRaw(`data_atendimento::date >= to_date('${initialDate}', 'yyyy-mm-dd')`);
      query.whereRaw(`data_atendimento::date <= to_date('${finalDate}', 'yyyy-mm-dd')`);
    }

    const result = await query;

    return result[0].count as number;
  }

  async getFinishedStockServicesQuantity(channel?: string, product?: number, initialDate?: string, finalDate?: string): Promise<number | null> {
    const query = internalDB_v2.table('services_info').count();

    query.whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19]);

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }


    if (initialDate && finalDate) {
      query.whereRaw(`data_atendimento::date >= to_date('${initialDate}', 'yyyy-mm-dd')`);
      query.whereRaw(`data_atendimento::date <= to_date('${finalDate}', 'yyyy-mm-dd')`);
    }

    const result = await query;

    return result[0].count as number;
  }

  async getServicesQuantityByYear(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'year\', data_atendimento) as date'),
      ])
      .groupByRaw('date_trunc(\'year\', data_atendimento)')
      .orderByRaw('1 desc');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as Promise<DateGroupBy[] | null>;
  }

  async getTotalYears(): Promise<unknown[]> {
    const query = internalDB_v2.table('services_info')
      .select([internalDB_v2.raw('date_part(\'year\', data_atendimento) as totalYears')])
      .distinct();

    const result = await query;

    return result;
  }

  async getServicesQuantityByMonth(year: number, channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'month\', data_atendimento) as date'),
      ])
      .groupByRaw('date_trunc(\'month\', data_atendimento)');
    // .orderByRaw('1 desc');

    if (year) {
      query.whereRaw(`date_part('year', data_atendimento) = ${year}`);

    } else {
      query.whereRaw('data_atendimento >= current_date - interval \'2\' year');
    }

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as Promise<DateGroupBy[] | null>;
  }

  async getFinishedServicesQuantityByMonth(year: number, channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'month\', data_finalizacao_atendimento) as date'),
      ])
      //.whereRaw('data_atendimento > current_date - interval \'11\' month')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'month\', data_finalizacao_atendimento)');
    // .orderByRaw('1 desc');

    if (year) {
      query.whereRaw(`date_part('year', data_finalizacao_atendimento) = ${year}`);
    } else {
      query.whereRaw('data_finalizacao_atendimento > current_date - interval \'11\' month');
    }

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as Promise<DateGroupBy[] | null>;
  }

  async getFinishedServicesQuantityByMonthStock(year: number, channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'month\', data_atendimento) as date'),
      ])
      //.whereRaw('data_atendimento > current_date - interval \'11\' month')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'month\', data_atendimento)');
    // .orderByRaw('1 desc');

    if (year) {
      query.whereRaw(`date_part('year', data_atendimento) = ${year}`);
    } else {
      query.whereRaw('data_atendimento > current_date - interval \'11\' month');
    }

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as Promise<DateGroupBy[] | null>;
  }

  async getAccumulatedServicesQuantityByMonth(year: number, channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const innerQueryRaw = `
        (select distinct date_trunc('month', data_atendimento) m
        from services_info
        where date_part('year', data_atendimento) = ${year ? year : 'date_part(\'year\', current_date)'}) months
      `;
    const innerQuery = internalDB_v2.raw(innerQueryRaw);

    const query = internalDB_v2.table('services_info')
      .leftJoin(innerQuery, internalDB_v2.raw('m >= data_atendimento'))
      .select([
        internalDB_v2.raw('count(*)::integer as quantity'),
        internalDB_v2.raw('m as date')
      ])
      .whereNotIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .whereNotNull('m')
      .groupBy('m');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.where('produto_id', product);
    }

    const result = await query;
    return result as unknown as DateGroupBy[];
  }

  async getServicesQuantityByChannel(product?: number, initialDate?: string, finalDate?: string): Promise<unknown> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('canal_atendimento as channel'),
      ])
      .groupByRaw('canal_atendimento')
      .orderByRaw('1 desc');

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    if (initialDate && finalDate) {
      query.whereRaw(`data_atendimento::date >= to_date('${initialDate}', 'yyyy-mm-dd')`);
      query.whereRaw(`data_atendimento::date <= to_date('${finalDate}', 'yyyy-mm-dd')`);
    }

    const result = await query;

    return result;
  }

  async getServicesQuantityByProduct(channel?: string, initialDate?: string, finalDate?: string): Promise<unknown> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('services_info.produto as product'),
      ])
      .groupByRaw('services_info.produto')
      .orderByRaw('1 desc');

    if (channel) {
      query.whereRaw(`lower(services_info.canal_atendimento) = lower('${channel}')`);
    }

    if (initialDate && finalDate) {
      query.whereRaw(`data_atendimento::date >= to_date('${initialDate}', 'yyyy-mm-dd')`);
      query.whereRaw(`data_atendimento::date <= to_date('${finalDate}', 'yyyy-mm-dd')`);
    }

    const result = await query;

    return result;
  }

  async getServicesQuantityByClient(channel?: string, product?: number, initialDate?: string, finalDate?: string): Promise<unknown> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(*)::integer as quantity'),
        internalDB_v2.raw('coplan_cliente_info.id as id'),
        internalDB_v2.raw('coplan_cliente_info.nome_cliente as client'),
      ])
      .innerJoin('coplan_cliente_info', 'coplan_cliente_info.id', 'services_info.cliente_id')
      .groupByRaw('coplan_cliente_info.nome_cliente, coplan_cliente_info.id')
      .orderByRaw('1 desc');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    if (initialDate && finalDate) {
      query.whereRaw(`data_atendimento >= to_date('${initialDate}', 'yyyy-mm-dd')`);
      query.whereRaw(`data_atendimento <= to_date('${finalDate}', 'yyyy-mm-dd')`);
    }

    const result = await query;

    return result;
  }

  async getLast7DaysServicesQuantityByDay(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'day\', data_atendimento) as date'),
      ])
      .whereRaw('data_atendimento >= current_date - interval \'6\' day')
      .groupByRaw('date_trunc(\'day\', data_atendimento)')
      .orderByRaw('date_trunc(\'day\', data_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast7DaysFinishedServicesQuantityByDay(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'day\', data_finalizacao_atendimento) as date'),
      ])
      .whereRaw('data_finalizacao_atendimento >= current_date - interval \'6\' day')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'day\', data_finalizacao_atendimento)')
      .orderByRaw('date_trunc(\'day\', data_finalizacao_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast7DaysFinishedServicesQuantityByDayStock(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'day\', data_atendimento) as date'),
      ])
      .whereRaw('data_atendimento >= current_date - interval \'6\' day')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'day\', data_atendimento)')
      .orderByRaw('date_trunc(\'day\', data_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast30DaysServicesQuantityByDay(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'day\', data_atendimento) as date'),
      ])
      .whereRaw('data_atendimento >= current_date - interval \'29\' day')
      .groupByRaw('date_trunc(\'day\', data_atendimento)')
      .orderByRaw('date_trunc(\'day\', data_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast30DaysFinishedServicesQuantityByDay(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'day\', data_finalizacao_atendimento) as date'),
      ])
      .whereRaw('data_finalizacao_atendimento >= current_date - interval \'29\' day')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'day\', data_finalizacao_atendimento)')
      .orderByRaw('date_trunc(\'day\', data_finalizacao_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast30DaysFinishedServicesQuantityByDayStock(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'day\', data_atendimento) as date'),
      ])
      .whereRaw('data_atendimento >= current_date - interval \'29\' day')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'day\', data_atendimento)')
      .orderByRaw('date_trunc(\'day\', data_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast12MonthsServicesQuantityByMonth(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'month\', data_atendimento) as date'),
      ])
      .whereRaw('data_atendimento > current_date - interval \'11\' month')
      .groupByRaw('date_trunc(\'month\', data_atendimento)')
      .orderByRaw('date_trunc(\'month\', data_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast12MonthsFinishedServicesQuantityByMonth(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'month\', data_finalizacao_atendimento) as date'),
      ])
      .whereRaw('data_finalizacao_atendimento > current_date - interval \'11\' month')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'month\', data_finalizacao_atendimento)')
      .orderByRaw('date_trunc(\'month\', data_finalizacao_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast12MonthsFinishedServicesQuantityByMonthStock(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'month\', data_atendimento) as date'),
      ])
      .whereRaw('data_atendimento > current_date - interval \'11\' month')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'month\', data_atendimento)')
      .orderByRaw('date_trunc(\'month\', data_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast3YearsServicesQuantityByYear(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'year\', data_atendimento) as date'),
      ])
      .whereRaw('data_atendimento >= current_date - interval \'2\' year')
      .groupByRaw('date_trunc(\'year\', data_atendimento)')
      .orderByRaw('date_trunc(\'year\', data_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast3YearsFinishedServicesQuantityByYear(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'year\', data_finalizacao_atendimento) as date'),
      ])
      .whereRaw('data_finalizacao_atendimento >= current_date - interval \'2\' year')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'year\', data_finalizacao_atendimento)')
      .orderByRaw('date_trunc(\'year\', data_finalizacao_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getLast3YearsFinishedServicesQuantityByYearStock(channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'year\', data_atendimento) as date'),
      ])
      .whereRaw('data_atendimento >= current_date - interval \'2\' year')
      .whereIn('situacao_atendimento_id', [5, 10, 12, 14, 19])
      .groupByRaw('date_trunc(\'year\', data_atendimento)')
      .orderByRaw('date_trunc(\'year\', data_atendimento) desc');


    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.whereRaw(`produto_id = '${product}'`);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getAccumulatedServicesByFilter(interval: number, type: 'day' | 'month' | 'year', channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const innerQueryRaw = `
        (select distinct date_trunc('${type}', data_atendimento) m
        from services_info
        where data_atendimento >= current_date - interval '${interval}' ${type}) months
      `;
    const innerQuery = internalDB_v2.raw(innerQueryRaw);

    const query = internalDB_v2.table('services_info')
      .leftJoin(innerQuery, internalDB_v2.raw('m >= data_atendimento'))
      .select([
        internalDB_v2.raw('count(*)::integer as quantity'),
        internalDB_v2.raw('m as date')
      ])
      .whereNotIn('situacao_atendimento_id', [9, 10, 12, 14, 19])
      .whereNotNull('m')
      .groupBy('m')
      .orderByRaw('m asc');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.where('produto_id', product);
    }

    const result = await query;
    return result;
  }

  async getTotalAccumulatedServices(channel?: string, product?: number, date?: string): Promise<number | null> {
    const query = internalDB_v2.table('services_info')
      .select(internalDB_v2.raw('count(*)::integer as quantity'))
      .whereNotIn('situacao_atendimento_id', [5, 10, 12, 14, 19]) // not sure about these status
      .whereNot('canal_atendimento', 'LIGACAO');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.where('produto_id', product);
    }

    if (date) {
      query.whereRaw(`data_atendimento <= to_date('${date}', 'yyyy-mm-dd')`);
    }

    const result: any = await query;
    const totalAccumulated = result[0].quantity;
    return totalAccumulated;
  }

  async getClientServicesQuantityByYear(client: number, channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'year\', data_atendimento) as date')
      ])
      .where('cliente_id', client)
      .groupByRaw('date_trunc(\'year\', data_atendimento)')
      .orderByRaw('date_trunc(\'year\', data_atendimento) desc');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.where('produto_id', product);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getClientUnfinishedServicesByYear(client: number, channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'year\', data_atendimento) as date')
      ])
      .where('cliente_id', client)
      .whereNotIn('situacao_atendimento_id', [5, 9, 10, 12, 14])
      .groupByRaw('date_trunc(\'year\', data_atendimento)')
      .orderByRaw('date_trunc(\'year\', data_atendimento)');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.where('produto_id', product);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getClientLast30DaysServiceQuantity(client: number, channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const makeDateLine = 'make_date(date_part(\'year\', data_atendimento)::integer, date_part(\'month\', now())::integer, date_part(\'day\', now())::integer)';
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('date_trunc(\'year\', data_atendimento) as date')
      ])
      .where('cliente_id', client)
      .whereRaw(`data_atendimento between ${makeDateLine} - 30 and ${makeDateLine}`)
      .groupByRaw('date_trunc(\'year\', data_atendimento)');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.where('produto_id', product);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getClientEvaluationRatioByYear(client: number, channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('(count(case when atendimento_nota <> 0 and atendimento_nota is not null then 1 end) * 100.0 / count(*)) as quantity'),
        internalDB_v2.raw('date_trunc(\'year\', data_atendimento) as date')
      ])
      .where('cliente_id', client)
      .groupByRaw('date_trunc(\'year\', data_atendimento)')
      .orderByRaw('date_trunc(\'year\', data_atendimento)');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.where('produto_id', product);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getClientAverageServiceTimeByYear(client: number, channel?: string, product?: number): Promise<DateGroupBy[] | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('avg(tempo_atendimento_int) as quantity'),
        internalDB_v2.raw('date_trunc(\'year\', data_atendimento) as date')
      ])
      .where('cliente_id', client)
      .whereRaw('tempo_atendimento_int <= 210')
      .whereRaw('tempo_atendimento_int > 0')
      .groupByRaw('date_trunc(\'year\', data_atendimento)')
      .orderByRaw('date_trunc(\'year\', data_atendimento)');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.where('produto_id', product);
    }

    const result = await query;

    return result as unknown as DateGroupBy[] | null;
  }

  async getServiceByStatus(product?: number): Promise<Array<{ quantity: number, status: number }> | null> {
    const queryByStatus = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('situacao_atendimento_id as status')
      ])
      .whereNotIn('situacao_atendimento_id', [0, 14, 27])
      .where('canal_atendimento', 'OS')
      .groupBy('situacao_atendimento_id');

    const queryTotal = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('-1 as status')
      ])
      .where('canal_atendimento', 'OS')
      .whereNotIn('situacao_atendimento_id', [0, 14, 27]);

    if (product) {
      queryByStatus.where('produto_id', product);
      queryTotal.where('produto_id', product);
    }
    const query = internalDB_v2.union([queryByStatus, queryTotal])
      .orderBy('status');

    const result = await query;

    return result as unknown as Array<{ quantity: number, status: number }>;
  }

  async getClientServicesByProduct(client: number, channel?: string, product?: number): Promise<Array<{ quantity: string, produto: string }> | null> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) as quantity'),
        internalDB_v2.raw('produto')
      ])
      .where('cliente_id', client)
      .groupBy('produto');

    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      query.where('produto_id', product);
    }

    const result = await query;

    return result as unknown as Array<{ quantity: string, produto: string }> | null;
  }

  async servicesQuantityByUserType(channel?: string, product?: number, initialDate?: Date, finalDate?: Date): Promise<unknown> {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(1) filter(where services_info.vinculado_por <> 0  and services_info.analise_por = 0 and services_info.desenvolvimento_por = 0)::integer "1"'),
        internalDB_v2.raw('count(1) filter(where services_info.analise_por <> 0 and services_info.desenvolvimento_por = 0)::integer "2"'),
        internalDB_v2.raw('count(1) filter(where services_info.desenvolvimento_por <> 0)::integer "3"')
      ])
      .whereNot('services_info.canal_atendimento', 'LIGACAO')
      .whereIn('services_info.situacao_atendimento_id', [19, 9, 10]);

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

  async getServicesQuantityByClientByMonth(clientId: number, year: number) {
    const query = internalDB_v2.table('services_info')
      .select([
        internalDB_v2.raw('count(*) as quantity'),
        internalDB_v2.raw('date_trunc(\'month\', data_atendimento) as date')
      ])
      .where('cliente_id', clientId)
      .whereRaw(`date_part('year', data_atendimento) = ${year}`)
      .groupByRaw('date');

    const result = await query;
    return result;
  }

  async getPrevious30DaysIntervalServicesQuantityByChannel(channel?: string): Promise<number | null> {
    const query = internalDB_v2.table('services_info').count('* as count');
    query.whereRaw("data_atendimento between now() - interval '60 days' and now() - interval '30 days'");
    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }
    const result: any = await query;
    return result[0].count as number;
  }

  async getPrevious30DaysIntervalFinishedServicesQuantityByChannel(channel?: string): Promise<number | null> {
    const query = internalDB_v2.table('services_info').count('* as count');
    query.whereIn('situacao_atendimento_id', [5, 10, 14, 19]);
    query.whereRaw("data_atendimento between now() - interval '60 days' and now() - interval '30 days'");
    if (channel) {
      query.whereRaw(`lower(canal_atendimento) = lower('${channel}')`);
    }
    const result: any = await query;
    return result[0].count as number;
  }

  async getStockOsList(
    type: 'new' | 'finished' | 'stock' | 'accumulated',
    initialDate: string,
    finalDate: string,
    channel?: string,
    product?: number,
    page = 1,
    limit = 5,
    search?: string,
    atendente?: string,
    cliente?: string,
  ): Promise<{ data: any[]; total: number } | null> {
    const finishedStatuses = [5, 10, 12, 14, 19];

    const buildBase = () => {
      const q = internalDB_v2.table('services_info')
        .leftJoin('coplan_cliente_info', 'coplan_cliente_info.id', 'services_info.cliente_id');

      switch (type) {
      case 'new':
        q.whereRaw(`services_info.data_atendimento::date between to_date('${initialDate}', 'yyyy-mm-dd') and to_date('${finalDate}', 'yyyy-mm-dd')`);
        break;
      case 'finished':
        q.whereRaw(`services_info.data_finalizacao_atendimento::date between to_date('${initialDate}', 'yyyy-mm-dd') and to_date('${finalDate}', 'yyyy-mm-dd')`);
        q.whereIn('services_info.situacao_atendimento_id', finishedStatuses);
        break;
      case 'stock':
        q.whereRaw(`services_info.data_atendimento::date between to_date('${initialDate}', 'yyyy-mm-dd') and to_date('${finalDate}', 'yyyy-mm-dd')`);
        q.whereNotIn('services_info.situacao_atendimento_id', finishedStatuses);
        break;
      case 'accumulated':
        q.whereRaw(`services_info.data_atendimento::date <= to_date('${finalDate}', 'yyyy-mm-dd')`);
        q.whereNotIn('services_info.situacao_atendimento_id', finishedStatuses);
        break;
      }

      if (channel) {
        q.whereRaw(`lower(services_info.canal_atendimento) = lower('${channel}')`);
      }

      if (product) {
        q.whereRaw(`services_info.produto_id = '${product}'`);
      }

      if (search) {
        q.whereRaw('services_info.id::text like ? || \'%\'', [search]);
      }

      if (atendente) {
        q.whereRaw('lower(services_info.nome_atendente) = lower(?)', [atendente]);
      }

      if (cliente) {
        q.whereRaw('lower(coplan_cliente_info.nome_cliente) = lower(?)', [cliente]);
      }

      return q;
    };

    const countResult: any = await buildBase().count('services_info.id as total').first();
    const total = Number(countResult?.total ?? 0);

    const data = await buildBase()
      .select([
        'services_info.id',
        'services_info.nome_atendente',
        'services_info.situacao_atendimento',
        'services_info.situacao_atendimento_id',
        'services_info.data_atendimento',
        'services_info.data_finalizacao_atendimento',
        'coplan_cliente_info.nome_cliente',
      ])
      .orderBy('services_info.data_atendimento', 'desc')
      .limit(limit)
      .offset((page - 1) * limit);

    return { data: data as any[], total };
  }

  async getStockOsGroupBy(
    type: 'new' | 'finished' | 'stock' | 'accumulated',
    initialDate: string,
    finalDate: string,
    groupBy: 'responsavel' | 'cliente',
    channel?: string,
    product?: number,
    metric: 'count' | 'sum_time' = 'count',
  ): Promise<{ name: string; value: number }[] | null> {
    const finishedStatuses = [5, 10, 12, 14, 19];

    const q = internalDB_v2.table('services_info')
      .leftJoin('coplan_cliente_info', 'coplan_cliente_info.id', 'services_info.cliente_id');

    switch (type) {
    case 'new':
      q.whereRaw(`services_info.data_atendimento::date between to_date('${initialDate}', 'yyyy-mm-dd') and to_date('${finalDate}', 'yyyy-mm-dd')`);
      break;
    case 'finished':
      q.whereRaw(`services_info.data_finalizacao_atendimento::date between to_date('${initialDate}', 'yyyy-mm-dd') and to_date('${finalDate}', 'yyyy-mm-dd')`);
      q.whereIn('services_info.situacao_atendimento_id', finishedStatuses);
      break;
    case 'stock':
      q.whereRaw(`services_info.data_atendimento::date between to_date('${initialDate}', 'yyyy-mm-dd') and to_date('${finalDate}', 'yyyy-mm-dd')`);
      q.whereNotIn('services_info.situacao_atendimento_id', finishedStatuses);
      break;
    case 'accumulated':
      q.whereRaw(`services_info.data_atendimento::date <= to_date('${finalDate}', 'yyyy-mm-dd')`);
      q.whereNotIn('services_info.situacao_atendimento_id', finishedStatuses);
      break;
    }

    if (channel) {
      q.whereRaw(`lower(services_info.canal_atendimento) = lower('${channel}')`);
    }

    if (product) {
      q.whereRaw(`services_info.produto_id = '${product}'`);
    }

    const nameColumn = groupBy === 'responsavel'
      ? 'services_info.nome_atendente'
      : 'coplan_cliente_info.nome_cliente';

    const valueExpr = metric === 'sum_time'
      ? `coalesce(sum(case when services_info.data_atendimento is not null and services_info.data_finalizacao_atendimento is not null and services_info.data_finalizacao_atendimento > services_info.data_atendimento then extract(epoch from (services_info.data_finalizacao_atendimento - services_info.data_atendimento)) / 60 else 0 end), 0)`
      : 'count(*)';

    q.whereNotNull(nameColumn)
      .select([
        internalDB_v2.raw(`${nameColumn} as name`),
        internalDB_v2.raw(`${valueExpr} as value`),
      ])
      .groupByRaw(nameColumn)
      .orderByRaw('value desc');

    const result = await q;
    return result as { name: string; value: number }[];
  }

}

export { ServiceRepository };
