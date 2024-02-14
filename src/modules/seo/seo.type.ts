export interface ISeoRequest {
    op: string,
    pruned?: string,
    //In searchapi wos is used to ad some filter in elasticsearch query
    wos?: string
}

export enum AllowedSeoOpTypes {
    Part = "part",
    Brand = "brand",
    Make = "make"
}

export interface IHeaders {
    'h-Custom': string;
}

export interface IReply {
    200: { success: boolean };
    302: { url: string };
    '4xx': { error: string };
}
