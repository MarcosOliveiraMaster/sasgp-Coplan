import { IDevRepository } from '../../repositories/interfaces/i-devs-repository';
import { ITramiteRepository } from '../../repositories/interfaces/i-tramites-repository';
import { DevDatesGetter } from '../../utils/dev-dates-getter';

class DevsStatusUseCase {
  private devDatesGetter: DevDatesGetter;
  constructor (
    private devRepository: IDevRepository,
    private tramiteRepository: ITramiteRepository
  ) {
    this.devDatesGetter = new DevDatesGetter(this.tramiteRepository);
  }

  async execute(product: number) {
    const [
      devs,
      backlogTotal,
      paralized,
      plannedTotal,
      doingPlanned,
      doingOS
    ] = await Promise.all([
      this.devRepository.getAll(),
      this.devRepository.getDevOSByStatus(3, product), // backlog
      this.devRepository.getDevOSByStatus(17, product), // paralized
      this.devRepository.getPlannedByDev([3, 4], product),
      this.devRepository.getPlannedByDev([4], product),
      this.devRepository.getOngoingByDev(product)
    ]);

    const startEndDates = await this.devDatesGetter.getStartEndDates(doingOS.map(d => d.id));

    const devsStatus = devs?.map((dev) => {
      const findById = (d: any) => d.usuario_id == dev.usuarioID;
      const doingIds = doingOS.filter(findById).map(e => e.id);
      const OSDates = doingIds.map(id => startEndDates[id]);
      const devDates = Object.values(OSDates);
      const devTime = devDates.map(dates => this.devDatesGetter.getDevTime(
        dates.map(d => d.startDate),
        dates.map(d => d.endDate!).filter(d => !!d)
      ));

      return {
        name: dev.nome,
        id: dev.usuarioID,
        backlog: backlogTotal.find(findById)?.quantity ?? 0,
        planned: plannedTotal.find(findById)?.planned_time ?? 0,
        paralized: paralized.find(findById)?.quantity ?? 0,
        planned_doing: doingPlanned.find(findById)?.planned_time ?? 0,
        doing: doingIds,
        executed: Number(devTime.reduce((acc, value) => value + acc, 0).toFixed(1))
      };
    });

    return devsStatus?.filter(dev => {
      const valueKeys = Object.keys(dev).filter(k => !['name', 'id', 'doing'].includes(k));
      const values = valueKeys.map(key => dev[key as keyof typeof dev]);
      return !(values.every(v => v == 0) && dev.doing.length == 0);
    });
  }
}

export {DevsStatusUseCase};
