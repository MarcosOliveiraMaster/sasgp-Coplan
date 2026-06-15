interface CallCxpress {
    created_at: string;
    _id: string;
    origin: string;
    destiny: string;
    duration: number;
    duration_with_cost: number;
    status: string;
    call_cost: number;
    id_queue: string;
    participants: CallParticipant[];
}

interface ExtensionCxpress {
    id: string;
    preferred_number: string;
    external_call: boolean;
    supervisor: boolean;
    extension: string;
    queues: QueueCxpress[];
    alias: string;
    accounts: {
        _id: string;
        name: string;
        email: string;
    }
}

interface CallParticipant {
    number: string;
    type: string;
    id_extension: string;
    time_start: string;
    duration: number;
    cost: number;
    time_end: string;
} 

interface QueueCxpress {
    _id: string;
    id_queue: string;
    name: string;
    extensions: string[];
}

export {CallCxpress, QueueCxpress, ExtensionCxpress};