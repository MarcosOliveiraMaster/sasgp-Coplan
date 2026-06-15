import { Tramite, TramiteAcao } from "@prisma/client";
import { ClienteMaisTramite } from "../../@types/external-db/tramite";
import { internalDB } from "../../database/internal-db";
import { ITramiteRepository } from "../interfaces/i-tramites-repository";
import { internalDB_v2 } from "../../database/internal-db-v2";
import { TramiteData, TramiteInfo } from "../../@types/internal-db/tramite-data";

const Acoes = [
    'CRIADO',
    'VINCULADO',
    'REJEITADO',
    'APROVACAO',
    'APROVADO',
    'NAO_APROVADO',
    'CANCELADO',
    'CONCLUIDO',
    'AVALIADO',
    'DEVOLVIDO',
    'DESENVOLVIMENTO',
    'MENSAGEM',
    'ENTREGUE',
    'TESTE',
    'TESTANDO',
    'TESTADO',
    'VISUALIZADO',
    'PLANEJAR',
    'DES_INICIADO',
    'DES_FINALIZADO',
    'DES_PARALIZADO',
    'ENTREGAR',
    'DEVOLVER_DEV',
    'ANALISANDO',
    'RESPOSTA',
    'DEVOLVIDO_PROD',
    'DEVOLVER_ANALISE'
];

function toDateWithoutTimezone(dateString: string): Date {
    return new Date(dateString + '+0000');
}

class TramiteRepository implements ITramiteRepository {
    async create(tramite: ClienteMaisTramite): Promise<Tramite> {
        const tramiteAcao = Acoes[tramite.atdo_tramite_acao - 1] as TramiteAcao;
        const createdTramite = await internalDB.tramite.upsert({
            where: { id: tramite.atdo_tramite_id },

            create: {
                id: tramite.atdo_tramite_id,
                serviceInfoId: tramite.atendimento_online_id.toString(),
                mensagem: tramite.atdo_tramite_mensagem,
                tramiteAcaoCodigo: tramite.atdo_tramite_acao,
                tramiteAcao: tramiteAcao,
                dataTramite: toDateWithoutTimezone(tramite.atdo_tramite_inc_em),
                usuarioTramite: tramite.atdo_tramite_inc_por
            },

            update: {
                serviceInfoId: tramite.atendimento_online_id.toString(),
                mensagem: tramite.atdo_tramite_mensagem,
                tramiteAcaoCodigo: tramite.atdo_tramite_acao,
                tramiteAcao: tramiteAcao,
                dataTramite: toDateWithoutTimezone(tramite.atdo_tramite_inc_em),
                usuarioTramite: tramite.atdo_tramite_inc_por
            }
        });

        return createdTramite;
    }

    async getStartDevDatesByServiceIds(ids: number[]): Promise<TramiteData[]> {
        const query = internalDB_v2.table('tramite')
            .select(
                internalDB_v2.raw('tramite.service_info_id'),
                internalDB_v2.raw('tramite.data_tramite::timestamptz')
            )
            .where('tramite.tramite_acao', 'DES_INICIADO')
            .whereIn('tramite.service_info_id', ids);

        const result = await query;
        return result as unknown as TramiteData[];
    }

    async getEndDevDatesByServiceId(serviceId: number, startDates: Date[]): Promise<TramiteData[]> {
        let rawQuery = `
            (select '${serviceId}' as service_info_id, null as data_tramite)
        `;
        for (let i = 0; i < startDates.length; i++) {
            rawQuery += ` union (
                select t.service_info_id, t.data_tramite::timestamptz
                from tramite t
                where t.tramite_acao_codigo not in (19, 12)
                    and t.data_tramite > to_timestamp('${startDates[i].toISOString().replace('T', ' ')}', 'YYYY-MM-DD HH24:MI:SS')
                    and t.service_info_id = '${serviceId}'
                order by t.data_tramite
                limit 1
            )`;
        }

        const query = await internalDB_v2.raw(rawQuery);
        const result = query.rows.length > 0 ? query.rows : [{ service_info_id: serviceId }];
        return result;
    }

    async getTramites(servicesIds: string[]): Promise<TramiteInfo[]> {
        const query = internalDB_v2.table('tramite')
          .select(internalDB_v2.raw('data_tramite::timestamptz as date'), 'tramite_acao as action', 'service_info_id as id')
          .whereIn('service_info_id', servicesIds)
          .whereNot('tramite_acao', 'MENSAGEM')
          .orderByRaw('service_info_id, data_tramite asc');
    
        const result = await query;
        return result;
      }

}

export { TramiteRepository };