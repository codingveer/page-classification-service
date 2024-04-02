import { Product } from "../search/search.type";

export interface Response { 
    meta: object; 
    widgets: object; 
    products: Product; 
    breadcrumbs: object; 
    years: object; 
    pageType: string; 
}

export interface RedirectResponse { 
    pageType: string; 
    redirectUri: string; 
    requestUri: string;
    statusCode: number; 
}