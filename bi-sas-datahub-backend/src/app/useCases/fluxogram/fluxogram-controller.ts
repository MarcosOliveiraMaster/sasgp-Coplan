import { Request, Response } from "express";
import { FluxogramUseCase } from "./fluxogram-use-case";

class FluxogramController {
    constructor (
        private fluxogramUseCase: FluxogramUseCase
    ) {}

    async handler(req: Request, res: Response) : Promise<Response> {
        const product = Number(req.query.product);

        const quantityByStatus = await this.fluxogramUseCase.execute({product});

        return res.status(200).json(quantityByStatus);
    }
}

export {FluxogramController};