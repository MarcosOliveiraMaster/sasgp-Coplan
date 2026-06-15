import { DevDates, StartEndDate } from "../@types/internal-db/dev-dates";
import { TramiteData } from "../@types/internal-db/tramite-data";
import { ITramiteRepository } from "../repositories/interfaces/i-tramites-repository";

class DevDatesGetter {
    constructor (
        private tramiteRepository: ITramiteRepository
    ) {}

    private async getStartDevDates(servicesIds: number[]): Promise<Array<{ id: number, startDates: Date[] }>> {
        const startDevDates = [];
        const startDevTramites = await this.tramiteRepository.getStartDevDatesByServiceIds(servicesIds ?? []);
    
        for (const id of servicesIds) {
          const tramitesById = startDevTramites.filter((obj: TramiteData) => obj.service_info_id === id);
          const startDates = tramitesById.map((obj: TramiteData) => obj.data_tramite);
          startDevDates.push({
            id,
            startDates
          });
        }
    
        return startDevDates;
      }
    
    async getStartFinishDates(servicesIds: number[]): Promise<DevDates[]> {
        const startDevDates = await this.getStartDevDates(servicesIds);
    
        const endDates = await Promise.all(servicesIds.map(id => {
          const startDates = startDevDates.find(obj => obj.id === id);
          return this.tramiteRepository.getEndDevDatesByServiceId(id, startDates!.startDates);
        }));
    
        const devDates: DevDates[] = [];
    
        for (const endDate of endDates) {
          const id = endDate[0].service_info_id;
          const dates = endDate.map(obj => obj.data_tramite).filter(obj => !!obj);
          const startDates = startDevDates.find(obj => obj.id == id);
          devDates.push({ ...startDates, endDates: dates } as DevDates);
        }
    
        return devDates;
      }
    
    getDevTime(startDates: Date[], endDates: Date[]): number {
        let total = 0;
        for (let i = 0; i < startDates.length; i++) {
          let endDate: Date;
          if (i >= endDates.length) {
            endDate = new Date();
          } else {
            endDate = endDates[i];
          }
          const diff = endDate.getTime() - startDates[i].getTime();
          total += diff;
        }
        return (total / 1000) / 60; // milliseconds to minutes
      }

      async getStartEndDates(servicesIds: string[]): Promise<Record<string, StartEndDate[]>> {
        const tramites = await this.tramiteRepository.getTramites(servicesIds!);

        const startEndDates: Record<string, StartEndDate[]> = {};
        for (let i=0; i<tramites.length; i++) {
          const tramite = tramites[i];
          if (!Object.keys(startEndDates).includes(tramite.id)) {
            startEndDates[tramite.id] = [];
          }
          if (tramite.action == 'DES_INICIADO') {
            let startEndDate: StartEndDate = {startDate: new Date(tramite.date)};
            if (!(i + 1 == tramites.length || tramites[i + 1].id != tramite.id)) {
              startEndDate.endDate = new Date(tramites[i + 1].date);
              i++;
            }
            startEndDates[tramite.id].push(startEndDate);
          }
        }

        return startEndDates;
      }
}

export {DevDatesGetter};