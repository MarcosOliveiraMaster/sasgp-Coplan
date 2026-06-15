// Types used on CallsIndicesUseCase

interface ResultByMonth {
    month: string;
    quantity: number;
}

interface CallsIndices {
    averageCallByDay: number;
    averageNotAnsweredCallByDay: number;
    averageCallTime: number;
    callByMonth: ResultByMonth[];
    notAnsweredByMonth: ResultByMonth[];
    averageCallByDayPerMonth: ResultByMonth[];
}

export {CallsIndices};
