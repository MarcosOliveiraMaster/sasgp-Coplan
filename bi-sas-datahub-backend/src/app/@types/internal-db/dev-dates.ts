interface DevDates {
    id: number;
    startDates: Date[];
    endDates: Date[];
}

interface StartEndDate {
    startDate: Date;
    endDate?: Date;
} 

export {DevDates, StartEndDate};