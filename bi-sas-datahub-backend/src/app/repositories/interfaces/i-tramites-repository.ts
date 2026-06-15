import { Tramite } from "@prisma/client";
import { ClienteMaisTramite } from "../../@types/external-db/tramite";
import { TramiteData, TramiteInfo } from "../../@types/internal-db/tramite-data";

interface ITramiteRepository {
    create(tramite: ClienteMaisTramite): Promise<Tramite>;
    getStartDevDatesByServiceIds(ids: number[]): Promise<TramiteData[]>;
    getEndDevDatesByServiceId(serviceId: number, startDates: Date[]): Promise<TramiteData[]>;
    getTramites(servicesIds: string[]): Promise<TramiteInfo[]>;
}

export {ITramiteRepository};