import { Request, Response } from "express";
import { CustosUseCases } from "./custos-use-cases";
import { createCustosValidator, getCustosValidator, idQueryValidator, updateCustoValidator } from "../../schemas/custos-validator";
import { SchemaValidationError } from "../../@types/errors/schema-validation-error";

class CustoController {
  constructor (
    private custosUseCases: CustosUseCases
  ) {}

  async handleCreate(req: Request, res: Response) {
    const payload = await createCustosValidator.parseAsync(req.body).catch(e => {
      throw new SchemaValidationError(e.errors[0].message);
    });

    const createdCustos = await this.custosUseCases.createCustos(payload);
    return res.status(200).json({message: `${createdCustos} registros criados com sucesso`});
  }

  async handleGetAll(req: Request, res: Response) {
    const query = await getCustosValidator.parseAsync(req.query).catch(e => {
      throw new SchemaValidationError(e.errors[0].message);
    });

    const custos = await this.custosUseCases.getCustos(query);
    return res.status(200).json(custos);
  }

  async handleUpdate(req: Request, res: Response) {
    const payload = await updateCustoValidator.parseAsync(req.body).catch(e => {
      throw new SchemaValidationError(e.errors[0].message);
    });

    const updatedCost = await this.custosUseCases.updateCusto(payload);
    return res.status(200).json({message: 'Custo atualizado com sucesso', custo: updatedCost});
  }

  async handleDelete(req: Request, res: Response) {
    const id = await idQueryValidator.parseAsync(req.query.id).catch(e => {
      throw new SchemaValidationError(e.errors[0].message);
    });

    const deletedCost = await this.custosUseCases.deleteCusto(id);
    return res.status(200).json({message: `Custo ${id} deletado com sucesso`, custo: deletedCost});
  }
}

export {CustoController};