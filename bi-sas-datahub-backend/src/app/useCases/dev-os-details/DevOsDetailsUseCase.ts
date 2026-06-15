import { DevDates } from '../../@types/internal-db/dev-dates';
import { TramiteData } from '../../@types/internal-db/tramite-data';
import { IDevRepository } from '../../repositories/interfaces/i-devs-repository';
import { ITramiteRepository } from '../../repositories/interfaces/i-tramites-repository';
import { DevDatesGetter } from '../../utils/dev-dates-getter';
import { DevOsDetailsDTO } from './DevOsDetailsDTO';

class DevOsDetailsUseCase {
  private devDatesGetter: DevDatesGetter;
  constructor(
    private devsRepository: IDevRepository,
    private tramiteRepository: ITramiteRepository
  ) {
    this.devDatesGetter = new DevDatesGetter(this.tramiteRepository);
  }

  async execute(data: DevOsDetailsDTO) {
    const devOsDetails = await this.devsRepository.getDevOsDetails(data.devID, data.page, data.limit, data.status, data.initialDate, data.finalDate, data.product);
    const servicesIds = devOsDetails?.map(obj => obj.id);
    const devDates = await this.devDatesGetter.getStartFinishDates(servicesIds ?? []);
    const devDetails = devOsDetails?.map(obj => {
      const { id } = obj;
      const { startDates, endDates } = devDates.find(obj => obj.id == id) as DevDates;
      const isFinished = startDates.length === endDates.length;
      const situacao = obj.status;
      let status;
      if (situacao == 17) {
        status = 'paralisado';
      } else if ([4, 15, 23].includes(situacao)) {
        status = 'desenvolvendo';
      } else if ([5, 6, 7, 8, 9, 10, 12, 14, 19].includes(situacao)) {
        status = 'finalizado';
      } else {
        status = 'backlog';
      }
      const devTime = this.devDatesGetter.getDevTime(startDates, endDates);
      if (!isFinished) return { ...obj, status, tempo_executado: Number(devTime.toFixed(1)) };
      const endDate = new Date(Math.max(...endDates as any));
      return { ...obj, data_fim_dev: endDate, tempo_executado: Number(devTime.toFixed(1)), status };
    });
    return devDetails;
  }

  async fastExecute(data: DevOsDetailsDTO) {
    const devOsDetails = await this.devsRepository.getDevOsDetails(data.devID, data.page, data.limit, data.status, data.initialDate, data.finalDate, data.product, data.search);
    const servicesIds = devOsDetails?.map(obj => obj.id.toString());

    const startEndDates = await this.devDatesGetter.getStartEndDates(servicesIds!);

    const devDetails = devOsDetails?.map(obj => {
      const {id} = obj;
      const startDates = startEndDates[id].map(o => o.startDate);
      const endDates = startEndDates[id].map(o => o.endDate).filter(o => !!o);
      const isFinished = startDates.length === endDates.length;
      const situacao = obj.status;
      let status;
      if (situacao == 17) {
        status = 'paralisado';
      } else if ([4, 15, 23].includes(situacao)) {
        status = 'desenvolvendo';
      } else if ([5, 6, 7, 8, 9, 10, 12, 14, 19].includes(situacao)) {
        status = 'finalizado';
      } else {
        status = 'backlog';
      }
      const devTime = this.devDatesGetter.getDevTime(startDates, endDates as Date[]);
      if (!isFinished) return { ...obj, status, tempo_executado: Number(devTime.toFixed(1)) };
      const endDate = new Date(Math.max(...endDates as any));
      return { ...obj, data_fim_dev: endDate, tempo_executado: Number(devTime.toFixed(1)), status };
    });
    return devDetails;
  }
}

export { DevOsDetailsUseCase };
