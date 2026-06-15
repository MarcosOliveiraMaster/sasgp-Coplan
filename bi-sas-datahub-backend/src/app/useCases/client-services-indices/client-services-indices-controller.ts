import { Request, Response } from "express";
import { ClientServicesIndicesUseCase } from "./client-services-indices-use-case";

class ClientServicesIndicesController {
    constructor (
        private clientServicesIndicesUseCase: ClientServicesIndicesUseCase
    ) {}

    async handler(req: Request, res: Response) {
        const {clientId} = req.params;
        const {channel, product} = req.query;

        const result = await this.clientServicesIndicesUseCase.execute({client: Number(clientId), channel, product: Number(product)});

        return res.status(200).json(result);
    }
}

export {ClientServicesIndicesController};