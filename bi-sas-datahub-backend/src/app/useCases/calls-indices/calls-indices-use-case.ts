import { ILigacaoRepository } from '../../repositories/interfaces/i-ligacao-repository';
import { CallsIndices } from './calls-indices-type';

class CallsIndicesUseCase {
  constructor (
        private ligacaoRepository: ILigacaoRepository
  ) {}

  async execute() {
    const [
      years,
      averageCallByDay,
      averageNotAnsweredCallByDay,
      averageCallTime,
      callByMonth,
      notAnsweredByMonth,
      averageCallByDayPerMonth
    ] = await Promise.all([
      this.ligacaoRepository.getYears(),
      this.ligacaoRepository.getAverageCallByDay(),
      this.ligacaoRepository.getAverageNotAnsweredCallByDay(),
      this.ligacaoRepository.getAverageCallTime(),
      this.ligacaoRepository.getCallByMonth(),
      this.ligacaoRepository.getNotAnsweredByMonth(),
      this.ligacaoRepository.getAverageCallByDayPerMonth()
    ]);

    const result: Record<string, CallsIndices> = {};

    for (const year of years ?? []) {
      const yearCallByMonth = callByMonth
        ?.filter(obj => obj.year === year)
        ?.map(({quantity, month}) => {return {quantity, month};});

      const yearNotAnsweredByMonth = notAnsweredByMonth
        ?.filter(obj => obj.year === year)
        ?.map(({quantity, month}) => {return {quantity, month};});

      const yearAverageCallByDayPerMonth = averageCallByDayPerMonth
        ?.filter(obj => obj.year === year)
        ?.map(({quantity, month}) => {return {quantity, month};});

      result[year] = {
        averageCallByDay: 0,
        averageNotAnsweredCallByDay: 0,
        averageCallTime: 0,
        callByMonth: [],
        notAnsweredByMonth: [],
        averageCallByDayPerMonth: []
      };

      result[year].averageCallByDay = averageCallByDay?.find(obj => obj.date === year)?.quantity ?? 0;
      result[year].averageNotAnsweredCallByDay = averageNotAnsweredCallByDay?.find(obj => obj.date === year)?.quantity ?? 0;
      result[year].averageCallTime = averageCallTime?.find(obj => obj.date === year)?.quantity ?? 0;
      result[year].callByMonth = yearCallByMonth ?? [];
      result[year].notAnsweredByMonth = yearNotAnsweredByMonth ?? [];
      result[year].averageCallByDayPerMonth = yearAverageCallByDayPerMonth ?? [];
    }

    return result;
  }
}

export {CallsIndicesUseCase};
