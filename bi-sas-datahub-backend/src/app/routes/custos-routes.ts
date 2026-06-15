import { Request, Response, Router } from "express";
import { custosController } from "../useCases/custos-crud";
import { yearBalanceController } from "../useCases/year-balance";
import { expectedAndRealizedController } from "../useCases/expected-and-realized";
import { expectedAndRealizedByCategoryController } from "../useCases/expected-and-realized-by-category";
import { monthlyBalanceController } from "../useCases/monthly-balance";

const custosRouter = Router();

custosRouter.post('/custos', (req: Request, res: Response) => {
  return custosController.handleCreate(req, res);
});

custosRouter.get('/custos', (req: Request, res: Response) => {
  return custosController.handleGetAll(req, res);
});

custosRouter.put('/custos', (req: Request, res: Response) => {
  return custosController.handleUpdate(req, res);
});

custosRouter.delete('/custos', (req: Request, res: Response) => {
  return custosController.handleDelete(req, res);
});

custosRouter.get('/custos/balance/year', (req: Request, res: Response) => {
  return yearBalanceController.handler(req, res);
});

custosRouter.get('/custos/expectedXrealized', (req: Request, res: Response) => {
  return expectedAndRealizedController.handler(req, res);
});

custosRouter.get('/custos/expectedXrealized/category', (req: Request, res: Response) => {
  return expectedAndRealizedByCategoryController.handler(req, res);
});

custosRouter.get('/custos/balance/monthly', (req: Request, res: Response) => {
  return monthlyBalanceController.handler(req, res);
});

export {custosRouter};