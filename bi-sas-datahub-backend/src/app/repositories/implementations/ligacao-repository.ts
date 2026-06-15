/* eslint-disable @typescript-eslint/no-explicit-any */

import { Call } from '../../@types/internal-db/call';
import { DateGroupBy } from '../../@types/internal-db/data-group-by';
import { QuantityGroupByMonthYear } from '../../@types/internal-db/quantity-group-by-month-year';
import { internalDB } from '../../database/internal-db';
import { internalDB_v2 } from '../../database/internal-db-v2';
import { ILigacaoRepository } from '../interfaces/i-ligacao-repository';

class LigacaoRepository implements ILigacaoRepository {
  async getAverageCallByDay(): Promise<DateGroupBy[] | null> {
    const innerQueryRaw = `
            (select count(*) as quantity, date_trunc('day', data) date
            from ligacao
            group by date_trunc('day', data)) as call_by_day
        `;

    const innerQuery = internalDB_v2.raw(innerQueryRaw);

    const query = internalDB_v2.select([
      internalDB_v2.raw('round(avg(quantity))::integer as quantity'),
      internalDB_v2.raw('date_part(\'year\', date)::varchar as date')
    ])
      .from(innerQuery)
      .groupByRaw('date_part(\'year\', date)');

    const result = await query;

    return result as unknown as DateGroupBy[];
  }

  async getAverageNotAnsweredCallByDay(): Promise<DateGroupBy[] | null> {
    const innerQueryRaw = `
            (select count(*) as quantity, date_trunc('day', data) date
            from ligacao
            where ligacao.status in ('not-answered', 'NO ANSWER')
            group by date_trunc('day', data)) as call_by_day
        `;

    const innerQuery = internalDB_v2.raw(innerQueryRaw);

    const query = internalDB_v2.select([
      internalDB_v2.raw('round(avg(quantity))::integer as quantity'),
      internalDB_v2.raw('date_part(\'year\', date)::varchar as date')
    ])
      .from(innerQuery)
      .groupByRaw('date_part(\'year\', date)');

    const result = await query;

    return result as unknown as DateGroupBy[];
  }

  async getAverageCallTime(): Promise<DateGroupBy[] | null> {
    // Return time in seconds
    const query = internalDB_v2.table('ligacao')
      .select([
        internalDB_v2.raw('round(avg(duracao))::integer as quantity'),
        internalDB_v2.raw('date_part(\'year\', data)::varchar as date')
      ])
      .groupByRaw('date_part(\'year\', data)');
    const result = await query;
    return result as unknown as DateGroupBy[];
  }

  async getCallByMonth(): Promise<QuantityGroupByMonthYear[] | null> {
    const query = internalDB_v2.table('ligacao')
      .select([
        internalDB_v2.raw('count(*)::integer as quantity'),
        internalDB_v2.raw('date_trunc(\'month\', data) as month'),
        internalDB_v2.raw('date_part(\'year\', data)::varchar as year')
      ])
      .groupByRaw('date_trunc(\'month\', data), date_part(\'year\', data)');
    const result = await query;
    return result as unknown as QuantityGroupByMonthYear[];
  }

  async getNotAnsweredByMonth(): Promise<QuantityGroupByMonthYear[] | null> {
    const query = internalDB_v2.table('ligacao')
      .select([
        internalDB_v2.raw('count(*)::integer as quantity'),
        internalDB_v2.raw('date_trunc(\'month\', data) as month'),
        internalDB_v2.raw('date_part(\'year\', data)::varchar as year')
      ])
      .whereRaw('lower(status) in (\'not-answered\', \'no answer\')')
      .groupByRaw('date_trunc(\'month\', data), date_part(\'year\', data)');
    const result = await query;
    return result as unknown as QuantityGroupByMonthYear[];
  }

  async getAverageCallByDayPerMonth(): Promise<QuantityGroupByMonthYear[] | null> {
    const innerQueryRaw = `
            (select count(*) as count, date_trunc('day', data) as date
            from ligacao
            group by date_trunc('day', data)) call_by_day
        `;
    const innerQuery = internalDB_v2.raw(innerQueryRaw);

    const query = internalDB_v2.select([
      internalDB_v2.raw('round(avg(count))::integer as quantity'),
      internalDB_v2.raw('date_trunc(\'month\', date) as month'),
      internalDB_v2.raw('date_part(\'year\', date)::varchar as year')
    ])
      .from(innerQuery)
      .groupByRaw('date_trunc(\'month\', date), date_part(\'year\', date)');

    const result = await query;
    return result as unknown as QuantityGroupByMonthYear[];
  }

  async getYears(): Promise<string[] | null> {
    const query = internalDB_v2.table('ligacao')
      .select(internalDB_v2.raw('distinct date_part(\'year\', data)::varchar as year'));
    const result: any[] | null = await query;

    return result?.map(obj => obj.year);
  }

  async create(call: Call) {
    const insertedLigacao = await internalDB.ligacao.upsert({
      where: { 
        data_origem: {
          data: call.date,
          origem: call.origin
        }
       },

      create: {
        data: call.date,
        idApi: call.idApi,
        origem: call.origin,
        destino: call.destiny,
        duracao: call.duration,
        tarifado: call.durationWithCost,
        status: call.status,
        valor: call.value
      },

      update: {
        idApi: call.idApi,
        origem: call.origin,
        destino: call.destiny,
        duracao: call.duration,
        tarifado: call.durationWithCost,
        status: call.status,
        valor: call.value
      }
    });

    return insertedLigacao;
  }
}

export { LigacaoRepository };
