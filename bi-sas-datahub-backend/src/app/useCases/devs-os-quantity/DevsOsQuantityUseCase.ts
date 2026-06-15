import { DevOsQuantityByMonthTree } from '../../@types/internal-db/dev-os-quantity-by-month-tree';
import { IDevRepository } from '../../repositories/interfaces/i-devs-repository';
import { DevsOsQuantityDTO } from './DevsOsQuantityDTO';

class DevsOsQuantityUseCase {
  constructor(
    private devsRepository: IDevRepository,
  ) { }

  async execute(data: DevsOsQuantityDTO) {
    const [
      devs,
      devOsQuantityByMonth,
      devOsTimeByMonth
    ] = await Promise.all([
      this.devsRepository.getAll(),
      this.devsRepository.getDevOsQuantityByMonth(data.year, data.product, data.initialDate, data.finalDate),
      this.devsRepository.getDevOsTimeByMonth(data.year, data.product, data.initialDate, data.finalDate),
    ]);

    const devOsInfoByMonth = devs?.map( dev => {
      return { name: dev.nome?.trim(), id: dev.usuarioID, osQuantity: [], osTime: [] };
    } );

    devOsQuantityByMonth?.forEach( record => {
      const foundDev = devOsInfoByMonth?.find( dev => dev.id == record.dev ) as DevOsQuantityByMonthTree;

      if (foundDev) {
        foundDev.osQuantity.push(record);
      }
    } );

    devOsTimeByMonth?.forEach( record => {
      const foundDev = devOsInfoByMonth?.find( dev => dev.id == record.dev ) as DevOsQuantityByMonthTree;

      if (foundDev) {
        foundDev.osTime.push(record);
      }
    } );

    return devOsInfoByMonth;
  }
}

export { DevsOsQuantityUseCase };
