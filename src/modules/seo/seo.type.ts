interface ISeoRequest {
    op: string
}

export enum OpTypes {
    Parts = "parts",
    Brands = "brands",
    Makes = "makes"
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
    ISeoRequest,
    IHeaders,
    IReply
}