/* eslint-disable @typescript-eslint/no-explicit-any */

import { DevDates } from '../../@types/internal-db/dev-dates';
import { IDevRepository } from '../../repositories/interfaces/i-devs-repository';
import { ITramiteRepository } from '../../repositories/interfaces/i-tramites-repository';
import { DevDatesGetter } from '../../utils/dev-dates-getter';
import { DevOverviewDTO } from './dev-overview-dto';

class DevOverviewUseCase {

  private devDatesGetter: DevDatesGetter;

  constructor(
    private devsRepository: IDevRepository,
    private tramiteRepository: ITramiteRepository
  ) {
    this.devDatesGetter = new DevDatesGetter(this.tramiteRepository);
  }

  private getOngoing(quantityByStatus: any) {
    const ongoingStatus = quantityByStatus.filter((obj: any) => [4, 15, 23].includes(obj.situacao_atendimento_id));
    const totalOngoing = ongoingStatus.reduce((accumulator: number, obj: any) => accumulator + obj.quantity, 0);
    return totalOngoing;
  }

  async execute(data: DevOverviewDTO) {
    const [
      tempoPlanejado,
      servicesIdsResult,
      quantityByStatus
    ] = await Promise.all([
      this.devsRepository.getTotalPlannedTime(data.devId, data.initialDate, data.finalDate, data.product),
      this.devsRepository.getDevServiceIds(data.devId, data.initialDate, data.finalDate, data.product),
      this.devsRepository.getDevQuantityByStatus(data.devId, data.initialDate, data.finalDate, data.product)
    ]);

    const servicesIds = servicesIdsResult.map((obj: { id: number }) => obj.id);
    const devDates = await this.devDatesGetter.getStartFinishDates(servicesIds);

    const totalExecutionTime = servicesIds.reduce((accumulator: number, id: number) => {
      const { startDates, endDates } = devDates.find(obj => obj.id == id) as DevDates;
      if (startDates.length != endDates.length) return accumulator;
      const devTime = this.devDatesGetter.getDevTime(startDates, endDates);
      return accumulator + devTime;
    }, 0);

    const paralyzed = quantityByStatus.find((obj: any) => obj.situacao_atendimento_id == 17);
    const ongoing = this.getOngoing(quantityByStatus);

    return {
      total_planejado: tempoPlanejado,
      total_executado: Number(totalExecutionTime.toFixed(1)),
      paralisados: paralyzed?.quantity ?? 0,
      em_andamento: ongoing
    };
  }

  async fastExecute(data: DevOverviewDTO) {
    const [
      tempoPlanejado,
      servicesIdsResult,
      quantityByStatus
    ] = await Promise.all([
      this.devsRepository.getTotalPlannedTime(data.devId, data.initialDate, data.finalDate, data.product),
      this.devsRepository.getDevServiceIds(data.devId, data.initialDate, data.finalDate, data.product),
      this.devsRepository.getDevQuantityByStatus(data.devId, data.initialDate, data.finalDate, data.product)
    ]);

    const servicesIds = servicesIdsResult.map((obj: { id: number }) => obj.id);
    const devDates = await this.devDatesGetter.getStartEndDates(servicesIds);
    const totalExecutionTime = servicesIds.reduce((accumulator: number, id: number) => {
      const startDates = devDates[id].map(o => o.startDate);
      const endDates = devDates[id].map(o => o?.endDate).filter(o => !!o);
      if (startDates.length != endDates.length) return accumulator;
      const devTime = this.devDatesGetter.getDevTime(startDates, endDates as Date[]);
      return accumulator + devTime;
    }, 0);

    const paralyzed = quantityByStatus.find((obj: any) => obj.situacao_atendimento_id == 17);
    const ongoing = this.getOngoing(quantityByStatus);

    return {
      total_planejado: tempoPlanejado,
      total_executado: Number(totalExecutionTime.toFixed(1)),
      paralisados: paralyzed?.quantity ?? 0,
      em_andamento: ongoing
    };
  }
}

export { DevOverviewUseCase };
