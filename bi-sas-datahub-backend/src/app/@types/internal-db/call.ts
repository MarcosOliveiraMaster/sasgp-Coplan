interface Call {
    date: Date;
    origin: string;
    idApi?: string;
    destiny: string;
    duration: number;
    durationWithCost: number;
    status: string;
    value: number;
}

export {Call};