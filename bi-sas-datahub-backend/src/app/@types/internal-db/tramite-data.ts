import { TramiteAcao } from "@prisma/client";

interface TramiteData {
    service_info_id: number;
    data_tramite: Date;
}

interface TramiteInfo {
    id: string;
    action: TramiteAcao;
    date: string;
}

export {TramiteData, TramiteInfo};