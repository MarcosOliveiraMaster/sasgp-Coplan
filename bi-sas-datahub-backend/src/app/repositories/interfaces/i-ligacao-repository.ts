import { Ligacao } from '@prisma/client';
import { Call } from '../../@types/internal-db/call';
import { DateGroupBy } from '../../@types/internal-db/data-group-by';
import { QuantityGroupByMonthYear } from '../../@types/internal-db/quantity-group-by-month-year';

interface ILigacaoRepository {
  getAverageCallByDay(): Promise<DateGroupBy[] | null>;
  getAverageNotAnsweredCallByDay(): Promise<DateGroupBy[] | null>;
  getAverageCallTime(): Promise<DateGroupBy[] | null>;
  getCallByMonth(): Promise<QuantityGroupByMonthYear[] | null>;
  getNotAnsweredByMonth(): Promise<QuantityGroupByMonthYear[] | null>;
  getAverageCallByDayPerMonth(): Promise<QuantityGroupByMonthYear[] | null>;
  getYears(): Promise<string[] | null>;
  create(call: Call): Promise<Ligacao>;
}

export { ILigacaoRepository };
