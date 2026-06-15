import { IServiceRepository } from "../../repositories/interfaces/i-service-repository";
import { FluxogramDTO } from "./fluxogram-dto";

class FluxogramUseCase {
    constructor (
        private servicesRepository: IServiceRepository,
    ) {}

    async execute(data: FluxogramDTO) {
        const statusMap: Record<string, number> = {
            "Analisar para continuar": 2, 
            "Cliente aguardando": 1,
            "Backlog análise": 16,
            "Backlog desenvolvimento": 3,
            "Atendimento iniciado": 23,
            "Análise iniciada": 24,
            "Desenvolvimento iniciado": 4,
            "Aguardando teste": 6,
            "Aguardando planejamento": 25,
            "Aguardando liberação teste": 5,
            "Desenvolvimento paralisado": 17,
            "Teste iniciado": 7,
            "Aguardando produção": 8,
            "Aguardando conclusão": 19,
            "Entregar ao cliente": 9,
            "Concluído": 10,
            "Cancelado": 12
        };

        const quantityByStatus = await this.servicesRepository.getServiceByStatus(data.product);

        const statusIndices = [];

        let total = quantityByStatus?.find(obj => obj.status === -1)?.quantity;

        if (!total) {
            total = 0;
        }

        for (const status in statusMap) {
            const quantity = quantityByStatus?.find(obj => obj.status === statusMap[status])?.quantity ?? 0;
            statusIndices.push({status: status, quantity, ratio: (Number(quantity) * 100.0 / total).toFixed(1)});
        }

        const result: any = {};

        result.cliente = statusIndices.filter((obj) => {return ["Analisar para continuar", "Aguardando conclusão"].includes(obj.status);});
        result.suporte = statusIndices.filter((obj) => {
            return ["Cliente aguardando", "Atendimento iniciado", "Entregar ao cliente"].includes(obj.status);
        });
        result.analista = statusIndices.filter((obj) => {
            return ["Backlog análise", "Backlog análise", "Aguardando planejamento", "Aguardando teste", "Teste iniciado"].includes(obj.status);
        });
        result.desenvolvimento = statusIndices.filter((obj) => {
            return ["Backlog desenvolvimento", "Desenvolvimento iniciado", "Aguardando liberação teste", "Aguardando produção", "Desenvolvimento paralisado"].includes(obj.status);
        });
        result.outros = statusIndices.filter(obj => {
            return ["Concluído", "Cancelado"].includes(obj.status);
        });

        return result;
    }
}

export {FluxogramUseCase};