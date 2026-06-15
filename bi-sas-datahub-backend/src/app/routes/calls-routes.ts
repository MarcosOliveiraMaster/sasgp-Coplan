import { Request, Response, Router } from "express";
import { callsIndicesController } from "../useCases/calls-indices";

const callsRoutes = Router();

callsRoutes.get('/calls/indices', (request: Request, response: Response) => {
    return callsIndicesController.handler(request, response);
});

export {callsRoutes};