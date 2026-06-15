import { Request, Response } from "express";
import { DevOverviewUseCase } from "./dev-overview-use-case";

class DevOverviewController {
    constructor (
        private devOverviewUseCase: DevOverviewUseCase
    ) {}

    async handler(req: Request, res: Response) {
        const {devID} = req.params;
        const {initialDate, finalDate, product} = req.query as any;

        const devOverview = await this.devOverviewUseCase.execute({devId: Number(devID), initialDate, finalDate, product});

        res.json(devOverview);
    }

    async handlerV2(req: Request, res: Response) {
        const {devID} = req.params;
        const {initialDate, finalDate, product} = req.query as any;

        const devOverview = await this.devOverviewUseCase.fastExecute({devId: Number(devID), initialDate, finalDate, product});

        res.json(devOverview);
    }
}

export {DevOverviewController};