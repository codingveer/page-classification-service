export interface ISeoRequest {
    op: string,
    //declared the params just to have in the API. Not used anywhere
    pruned?: string,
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

export interface ISeoDataFormat {
    text: string,
    link: string,
    pruned?: boolean,
}
