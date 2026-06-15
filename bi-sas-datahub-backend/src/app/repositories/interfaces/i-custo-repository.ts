import { Custo, CustoCategoria, CustoTipo } from "@prisma/client";
import { MonthRealizedExpected } from "../../@types/internal-db/month-realized-expected";

type Cost = Pick<Custo, 'mes' | 'tipo' | 'categoria' | 'valor'>;

interface ICustoRepository {
  getTotalOfType(type: CustoTipo): Promise<number>
  getExpectedAndRealized(category?: CustoCategoria): Promise<MonthRealizedExpected[]>
  getBalanceMonthly(): Promise<Array<{value: number}>>
  create(costs: Cost[]): Promise<number>
  update(cost: Partial<Custo>): Promise<Custo>
  delete(costId: number): Promise<Custo>
  getCosts(cost?: Partial<Custo>): Promise<Custo[]>
}

export {Cost, ICustoRepository};