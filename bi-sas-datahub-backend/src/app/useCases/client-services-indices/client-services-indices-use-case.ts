import { IServiceRepository } from "../../repositories/interfaces/i-service-repository";
import { ClientServicesIndicesDTO } from "./client-services-indices-dto";

class ClientServicesIndicesUseCase {
    constructor (
        private servicesRepository: IServiceRepository,
    ) {}

    async execute(data: ClientServicesIndicesDTO) {
        const {client, channel, product} = data;
        const [
            servicesQuantityByYear,
            unfinishedServicesByYear,
            last30DaysServicesQuantity,
            evaluationRatio,
            averageServiceTime,
            servicesByProduct,
            totalYears
        ] = await Promise.all([
            this.servicesRepository.getClientServicesQuantityByYear(client, channel, product),
            this.servicesRepository.getClientUnfinishedServicesByYear(client, channel, product),
            this.servicesRepository.getClientLast30DaysServiceQuantity(client, channel, product),
            this.servicesRepository.getClientEvaluationRatioByYear(client, channel, product),
            this.servicesRepository.getClientAverageServiceTimeByYear(client, channel, product),
            this.servicesRepository.getClientServicesByProduct(client, channel, product),
            this.servicesRepository.getTotalYears()
        ]);

        console.log(totalYears);

        const servicesByMonth = await Promise.all(totalYears.map( async (year) => {
          const totalYear = (year as any).totalyears;
          return {
            year: totalYear,
            data: await this.servicesRepository.getServicesQuantityByClientByMonth(client, totalYear)
          };
        }));

        const evaluationRatioFixed = evaluationRatio?.map((obj) => {
            return {date: obj.date, quantity: Number(obj.quantity).toFixed(1)};;
        });

        const averageServiceTimeFixed = averageServiceTime?.map(obj => {
        return {date: obj.date, quantity: obj.quantity.toFixed(1)};
        });

        const totalYearsList = totalYears?.map((obj: any) => {
            return obj.totalyears;
        });

        return {
            servicesQuantityByYear,
            unfinishedServicesByYear,
            last30DaysServicesQuantity,
            evaluationRatioFixed,
            averageServiceTimeFixed,
            servicesByProduct,
            totalYearsList,
            servicesByMonth
      };
    }
}

export {ClientServicesIndicesUseCase};
