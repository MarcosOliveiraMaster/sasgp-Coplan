import { $Enums, Custo, CustoCategoria, CustoTipo } from "@prisma/client";
import { Cost, ICustoRepository } from "../interfaces/i-custo-repository";
import { internalDB } from "../../database/internal-db";
import { internalDB_v2 } from "../../database/internal-db-v2";
import { MonthRealizedExpected } from "../../@types/internal-db/month-realized-expected";

class CustoRepository implements ICustoRepository {
  private year: number;
  constructor() {
    this.year = new Date().getFullYear();
  }

  async getBalanceMonthly(): Promise<Array<{value: number}>> {
    const currentMonth = new Date().getMonth() + 1;
    const query = internalDB_v2.table('custo')
      .select(internalDB_v2.raw(`
        distinct on (mes)
        (
          sum(case when tipo = 'PREVISTO' then valor else 0 end) over(partition by mes) -
          sum(case when tipo = 'REALIZADO' then valor else 0 end) over(partition by mes)
        ) value
      `))
      .whereRaw(`date_part('month', to_date(mes, 'mm/yyyy')) < ${currentMonth}`)
      .orderBy('mes');

      const result = await query;
      return result as unknown as Array<{value: number}>;
  }

  async getTotalOfType(type: CustoTipo): Promise<number> {
    const query = internalDB_v2.table('custo')
      .select(internalDB_v2.raw('sum(custo.valor) total'))
      .where('custo.tipo', type)
      .whereRaw(`custo.mes ~ '\\d\\d\\/${this.year}'`) // Uses regex to search for year
      .first();

    const result: any = await query;
    return result.total ?? 0;
  }

  async create(costs: Cost[]): Promise<number> {
    // Returns the quantity of inserted registers
    const result = await internalDB.custo.createMany({data: costs});
    return result.count;
  }

  async getExpectedAndRealized(category?: CustoCategoria): Promise<MonthRealizedExpected[]> {
    const query = internalDB_v2.table('custo')
      .select(internalDB_v2.raw(`
        distinct on (mes)
        mes as month,
        sum(case when tipo = 'REALIZADO' then valor else 0 end) over(partition by mes) as realized,
        sum(case when tipo = 'PREVISTO' then valor else 0 end) over(partition by mes) as expected
      `))
      .whereRaw(`date_part('year', to_date(mes, 'mm/yyyy')) = ${this.year}`);

      if (category) {
        query.where('custo.categoria', category);
      }

      const result = await query;
      return result as unknown as MonthRealizedExpected[];
  }

  async update(cost: Partial<Custo>): Promise<Custo> {
    if (!cost.id) {
      throw new Error("It is not possible to update a row without its id");
    }

    const data: any = {};
    cost.mes ? data.mes = cost.mes : null;
    cost.tipo ? data.tipo = cost.tipo : null;
    cost.categoria ? data.categoria = cost.categoria : null;
    cost.valor ? data.valor = cost.valor : null;

    const updatedCost = await internalDB.custo.update({
      where: {id: cost.id},

      data
    });

    return updatedCost;
  }

  async delete(costId: number): Promise<Custo> {
    const deletedCost = await internalDB.custo.delete({
      where: {id: costId}
    });

    return deletedCost;
  }

  async getCosts(cost?: Partial<Custo>): Promise<Custo[]> {
    if (!cost) {
      const custos = internalDB.custo.findMany();
      return custos;
    }
    const custos = await internalDB.custo.findMany({
      where: cost,
      orderBy: {
        mes: 'asc'
      }
    });
    return custos;
  }
}

export {CustoRepository};