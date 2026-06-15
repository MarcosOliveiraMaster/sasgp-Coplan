/* eslint-disable @typescript-eslint/no-explicit-any */

import { ClienteMaisServices } from '../../@types/external-db/cliente-mais-services';
import { quantityByInterval } from '../../@types/internal-db/quantity-by-interval';
import { internalDB } from '../../database/internal-db';
import { Prisma, ServicesInfo, ServicesPlanning } from '@prisma/client';
import { IServiceInfoRepository } from '../interfaces/i-service-info-repository';
import { AverageValue } from '../../@types/internal-db/average-value';
import { DateGroupBy } from '../../@types/internal-db/data-group-by';
import { ClientsGroupBy } from '../../@types/internal-db/clients-group-by';
import { serviceChannelMapping } from '../../@types/internal-db/service-channel-mapping';
import { PercentReturn } from '../../@types/internal-db/percent-return';
import { DevGroupByMonth } from '../../@types/internal-db/dev-group-by-month';
import { AverageRateByPerson } from '../../@types/internal-db/average-rate-by-person';
import { ServicesPlanningType } from '../../@types/external-db/services-planning';
import { QuantityByChannel } from '../../@types/internal-db/quantity-by-channel';

class ServicesInfoRepository implements IServiceInfoRepository {
  async getAverageServiceTime(daysInterval?: number): Promise<number | null> {

    const timeParameter: any = {};

    if (daysInterval) {
      // done in order to preserve the original behavior
      const intervalDate = new Date();
      intervalDate.setDate(intervalDate.getDate() - daysInterval);

      timeParameter.dataAtendimento = {
        gte: intervalDate
      };
    }

    const result = await internalDB.servicesInfo.aggregate({
      _avg: { tempoAtendimentoInt: true },
      where: {
        NOT: { tempoAtendimentoInt: null },
        tempoAtendimentoInt: {
          lte: 210,
        },
        ...timeParameter
      }
    });

    return result._avg.tempoAtendimentoInt;
  }

  async getPrevious30DaysIntervalAverageServiceTime() : Promise<number | undefined> {
    const query = `select avg(tempo_atendimento_int) as avg
      from services_info
      where tempo_atendimento_int <= 210
        and data_atendimento between now() - interval '60' day and now() - interval '30' day;`;

    const result = await internalDB.$queryRaw<AverageValue[]>(Prisma.raw(query));

    if (result) {
      return result[0].avg;
    }

    return result;

  }

  async getServicesRatedPercent(): Promise<number | null> {
    const result = await internalDB.$queryRaw<PercentReturn[]>`
      select (count(case when si.atendimento_nota is not null and si.atendimento_nota > 0 then 1 end) * 100.0 / count(*)) as percent
      from services_info si;
    `;

    const percent = result ? result[0]?.percent : 0;

    return percent;
  }

  async getLast30DaysAverageRates(): Promise<number | null> {
    const averageRate = await internalDB.$queryRaw<AverageValue[]>`
      select AVG(atendimento_nota)
        from services_info
      where data_atendimento >= current_date - interval '31' day
        and atendimento_nota is not null
        and atendimento_nota > 0;
    `;

    return averageRate[0].avg;
  }

  async getPrevious30DaysIntervalAverageRates(): Promise<number | null> {
    const averageRate = await internalDB.$queryRaw<AverageValue[]>`
      select AVG(atendimento_nota)
        from services_info
      where data_atendimento between now() - interval '60' day and now() - interval '30' day
        and atendimento_nota is not null
        and atendimento_nota > 0;
    `;

    return averageRate[0].avg;
  }

  async getLast30DaysServicesQuantity(): Promise<number | null> {
    const result = await internalDB.$queryRaw<quantityByInterval[]>`
      select count(*)
        from services_info service
      where service.data_atendimento >= current_date - interval '31' day;
    `;

    return result[0].count;
  }

  async getPrevious30DaysIntervalServicesQuantity(): Promise<number | undefined> {
    const query = `select count(1) as count
      from services_info
      where data_atendimento between now() - interval '60' day and now() - interval '30' day`;

    const result = await internalDB.$queryRaw<quantityByInterval[]>(Prisma.raw(query));

    if (result) {
      return result[0].count;
    }

    return result;
  }

  async getLast7DaysServicesQuantity(): Promise<number | null> {
    const result = await internalDB.$queryRaw<quantityByInterval[]>`
      select count(*)
        from services_info service
      where service.data_atendimento >= current_date - interval '7' day;
    `;

    return result[0].count;
  }

  async getLast12MonthsServicesQuantity(): Promise<number | null> {
    const result = await internalDB.$queryRaw<quantityByInterval[]>`
      select count(*)
        from services_info service
      where service.data_atendimento >= current_date - interval '12' month;
    `;

    return result[0].count;
  }

  async getLast12MonthsFinishedServicesQuantity(): Promise<number | null> {
    const result = await internalDB.$queryRaw<quantityByInterval[]>`
      select count(*)
        from services_info service
      where service.data_atendimento >= current_date - interval '12' month
        and service.situacao_atendimento_id in (5, 10, 14, 19);
    `;

    return result[0].count;
  }

  async getLast30DaysFinishedServicesQuantity(): Promise<number | null> {
    const result = await internalDB.$queryRaw<quantityByInterval[]>`
      select count(*)
        from services_info service
      where service.data_finalizacao_atendimento >= current_date - interval '31' day
        and service.situacao_atendimento_id in (5, 10, 12, 14, 19);
    `;

    return result[0].count;
  }

  async getLast30DaysFinishedServicesQuantityStock(): Promise<number | null> {
    const result = await internalDB.$queryRaw<quantityByInterval[]>`
      select count(1)
      from "services_info"
      where "situacao_atendimento_id" in (5, 10, 12, 14, 19)
      and data_atendimento::date >= (current_date - interval '31 days')
      and data_atendimento::date <= current_date
    `;
    return result[0].count;
  }

  async getPrevious30DaysIntervalFinishedServicesQuantity(): Promise<number | null> {
    const result = await internalDB.$queryRaw<quantityByInterval[]>`
      select count(*)
        from services_info service
      where data_atendimento between now() - interval '60' day and now() - interval '30' day
        and service.situacao_atendimento_id in (5, 10, 14, 19);
    `;

    return result[0].count;
  }

  async getLast7DaysFinishedServicesQuantity(): Promise<number | null> {
    const result = await internalDB.$queryRaw<quantityByInterval[]>`
      select count(*)
        from services_info service
      where service.data_atendimento >= current_date - interval '7' day
        and service.situacao_atendimento_id in (5, 10, 14, 19);
    `;

    return result[0].count;
  }

  async getLast30DaysServicesQuantityByDay(): Promise<DateGroupBy[] | null> {
    const result = await internalDB.$queryRaw`
      select count(1) as quantity, date_trunc('day', data_atendimento) as date
        from services_info
        where data_atendimento >= current_date - interval '31' day
      group by date
      order by date desc;
    `;

    return result as DateGroupBy[] | null;
  }

  async getLast30DaysFinishedServicesQuantityByDay(): Promise<DateGroupBy[] | null> {
    const result = await internalDB.$queryRaw`
      select count(1) as quantity, date_trunc('day', data_atendimento) as date
        from services_info
        where data_atendimento >= current_date - interval '31' day
          and situacao_atendimento_id in (5, 10, 14, 19)
      group by date
      order by date desc;
    `;

    return result as DateGroupBy[] | null;
  }

  async getLast12MonthsServicesQuantityByMonth(): Promise<DateGroupBy[] | null> {
    const result = await internalDB.$queryRaw`
      select count(1) as quantity, date_trunc('month', data_atendimento) as date
        from services_info
        where data_atendimento >= current_date - interval '12' month
      group by date
      order by date desc;
    `;

    return result as DateGroupBy[] | null;
  }

  async getLast12MonthsFinishedServicesQuantityByMonth(): Promise<DateGroupBy[] | null> {
    const result = await internalDB.$queryRaw`
      select count(1) as quantity, date_trunc('month', data_atendimento) as date
        from services_info
        where data_atendimento >= current_date - interval '12' month
          and situacao_atendimento_id in (5, 10, 14, 19)
      group by date
      order by date desc;
    `;

    return result as DateGroupBy[] | null;
  }

  async getLast3YearsServicesQuantityByYear(): Promise<DateGroupBy[] | null> {
    const result = await internalDB.$queryRaw`
    select count(1) as quantity, date_trunc('year', data_atendimento) as date
      from services_info
      where data_atendimento >= current_date - interval '3' year
    group by date
    order by date desc;
  `;

    return result as DateGroupBy[] | null;
  }

  async getLast3YearsFinishedServicesQuantityByYear(): Promise<DateGroupBy[] | null> {
    const result = await internalDB.$queryRaw`
    select count(1) as quantity, date_trunc('year', data_atendimento) as date
      from services_info
      where data_atendimento >= current_date - interval '3' year
        and situacao_atendimento_id in (5, 10, 14, 19)
    group by date
    order by date desc;
  `;

    return result as DateGroupBy[] | null;
  }

  async getServicesQuantityByClient(): Promise<ClientsGroupBy[] | null> {
    const result = await internalDB.$queryRaw<ClientsGroupBy[]>`
      select count(1) as quantity, cci.nome_cliente as client
        from services_info si,
          coplan_cliente_info cci
      where si.cliente_id = cci.id
      group by cci.nome_cliente
      order by quantity desc;
    `;

    return result;
  }

  async getServicesByChannel(): Promise<(Prisma.PickEnumerable<Prisma.ServicesInfoGroupByOutputType, 'canalAtendimento'> & { _count: { canalAtendimento: number } })[] | null> {
    const result = await internalDB.servicesInfo.groupBy({
      by: 'canalAtendimento',
      _count: { canalAtendimento: true },
      where: {
        NOT: { canalAtendimento: null },
      }
    });

    return result;
  }

  async getServicesByChannelWithCalls(): Promise<QuantityByChannel[] | null> {
    const result = await internalDB.$queryRaw`
      select count(*) as quantity, canal_atendimento as channel
      from services_info
      where canal_atendimento is not null
      group by canal_atendimento
      union
      select count(*) as quantity, 'LIGAÇÃO' as channel
      from ligacao
    `;

    return result as QuantityByChannel[];
  }

  async getServicesByPersonByMonth(): Promise<DevGroupByMonth[] | null> {
    const result = await internalDB.$queryRaw`
      select count(1) as quantity, si.nome_atendente as name, date_trunc('month', si.data_atendimento) as date
        from services_info si
      group by si.nome_atendente, date
      order by date desc, si.nome_atendente asc;
    `;

    return result as DevGroupByMonth[];
  }

  async getServicesByPersonByYear(): Promise<DevGroupByMonth[] | null> {
    const result = await internalDB.$queryRaw`
      select count(1) as quantity, si.nome_atendente as name, date_trunc('year', si.data_atendimento) as date
        from services_info si
      group by si.nome_atendente, date
      order by date desc, si.nome_atendente asc;
    `;

    return result as DevGroupByMonth[];
  }

  async getAverageRateByPerson(): Promise<AverageRateByPerson[] | null> {
    const result = await internalDB.$queryRaw<AverageRateByPerson[]>`
      select si.nome_atendente as name, trim(to_char(avg(si.atendimento_nota), 'L9G999G990D99'))  as average_rate
        from services_info si
      where si.atendimento_nota > 0
        and si.atendimento_nota is not null
      group by si.nome_atendente
      order by 1 desc;
    `;

    return result;
  }

  async getTotalAccumulatedServices(): Promise<any> {
    const result = await internalDB.$queryRaw<Array<{quantity: number}>>`
        select count(*) as quantity
        from services_info
        where situacao_atendimento_id not in (9, 10, 12, 14, 19)
      `;

    const totalAccumulated = Number(result[0].quantity);

    return totalAccumulated;
  }

  async create(service: ClienteMaisServices): Promise<ServicesInfo | null> {
    const createdService = await internalDB.servicesInfo.upsert({
      where: { id: service.atendimento_online_id.toString() },

      create: {
        id: service.atendimento_online_id.toString(),
        assuntoID: service.assunto_id,
        atendenteEmail: service.atendimento_online_email,
        clienteID: service.atendimento_online_cliente_id,
        cpfCnpj: service.atendimento_online_cpf_cnpj,
        dataAtendimento: service.atendimento_online_geracao,
        dataFinalizacaoAtendimento: service.atdo_online_concluido_em,
        nomeAtendente: service.atendimento_online_nome,
        usuarioID: service.atendimento_online_ini_por,
        situacaoAtendimentoID: service.atendimento_online_situacao,
        tempoAtendimento: service.atendimento_online_tempo,
        tempoAtendimentoInt: Number(service.atendimento_online_tempo) / 60,
        atendimentoNota: service.atendimento_online_avaliacao,
        descricao: service.atendimento_online_descricao,
        canalAtendimentoID: service.assunto_tipo,
        canalAtendimento: serviceChannelMapping[service.assunto_tipo],
        produto: service.sistema_nome,
        produtoID: service.sistema_id,
        vinculadoPor: service.atendimento_online_vinc_por,
        analisePor: service.atendimento_online_analise_por,
        desenvolvimentoPor: service.atendimento_online_dev_id
      },

      update: {
        assuntoID: service.assunto_id,
        atendenteEmail: service.atendimento_online_email,
        clienteID: service.atendimento_online_cliente_id,
        cpfCnpj: service.atendimento_online_cpf_cnpj,
        dataAtendimento: service.atendimento_online_geracao,
        dataFinalizacaoAtendimento: service.atdo_online_concluido_em,
        nomeAtendente: service.atendimento_online_nome,
        usuarioID: service.atendimento_online_ini_por,
        situacaoAtendimentoID: service.atendimento_online_situacao,
        tempoAtendimento: service.atendimento_online_tempo,
        tempoAtendimentoInt: Number(service.atendimento_online_tempo) / 60,
        atendimentoNota: service.atendimento_online_avaliacao,
        descricao: service.atendimento_online_descricao,
        canalAtendimentoID: service.assunto_tipo,
        canalAtendimento: serviceChannelMapping[service.assunto_tipo],
        produto: service.sistema_nome,
        produtoID: service.sistema_id,
        vinculadoPor: service.atendimento_online_vinc_por,
        analisePor: service.atendimento_online_analise_por,
        desenvolvimentoPor: service.atendimento_online_dev_id
      },
    });

    return createdService;
  }

  async insertServicePlanning(planning: ServicesPlanningType): Promise<ServicesPlanning | null> {
    const insertedPlanning = await internalDB.servicesPlanning.upsert({
      where: { id: planning.atdo_plan_id.toString() },

      create: {
        id: planning.atdo_plan_id.toString(),
        atendimentoID: planning.atendimento_online_id.toString(),
        devID: planning.atdo_plan_dev_id,
        dataPlanejamento: planning.atdo_plan_data,
        tempoPlanejamento: Number(planning.atdo_plan_tempo),
        dataInicioPlanejamento: planning.atdo_plan_inc_em,
        situacaoPlanejamento: planning.atdo_plan_situacao,
      },

      update: {
        atendimentoID: planning.atendimento_online_id.toString(),
        devID: planning.atdo_plan_dev_id,
        dataPlanejamento: planning.atdo_plan_data,
        tempoPlanejamento: Number(planning.atdo_plan_tempo),
        dataInicioPlanejamento: planning.atdo_plan_inc_em,
        situacaoPlanejamento: planning.atdo_plan_situacao,
      },
    });

    return insertedPlanning;
  }
}

export { ServicesInfoRepository };
