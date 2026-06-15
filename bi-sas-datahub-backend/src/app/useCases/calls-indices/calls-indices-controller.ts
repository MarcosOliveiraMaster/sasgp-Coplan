import { Request, Response } from "express";
import { CallsIndicesUseCase } from "./calls-indices-use-case";

class CallsIndicesController {
    constructor (
        private callsIndicesUseCase: CallsIndicesUseCase
    ) {}

    async handler(req: Request, res: Response): Promise<Response> {
        const callsIndices = await this.callsIndicesUseCase.execute();

        return res.status(200).json(callsIndices);
    }
}

export {CallsIndicesController};