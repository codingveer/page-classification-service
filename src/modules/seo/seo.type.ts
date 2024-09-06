import { Data } from "../search/search.type";

export interface ISeoRequest {
    op: string,
    //declared the params just to have in the API. Not used anywhere
    pruned?: string,
    wos?: string
    domain?: string,
    userId?: string,
    force_index?: string
}

export enum AllowedSeoOpTypes {
    Part = "Part",
    Brand = "Brand",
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

export interface SEOProducts {
    items: Data[],
    resultCount: number,
    pagination: {
        numberOfPages: number,
        currentPage: number,
        productsPerPage: number
    },
    sortBy: string
}

export interface SeoData {
    makes: string;
    brands: string;
    parts: string;
    whyChoose?: string;
    customersSaying?: string
}

export interface StaticContent {
    text: string;
    textBottom?: string;
    customContent?: string;
}
