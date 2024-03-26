
interface IQuerystring {
    q: string;
    wos?: string
}

interface Ifilters {
    filters: {
        wholesale:number
    }
}

interface IHeaders {
    'h-Custom': string;
}

interface IReply {
    200: { success: boolean };
    302: { url: string };
    '4xx': { error: string };
}

export type {
    IQuerystring,
    IHeaders,
    IReply,
    Ifilters
}