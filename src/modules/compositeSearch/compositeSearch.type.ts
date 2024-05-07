import { Product } from "../search/search.type";

export interface Response {
    meta: object;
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

export const VEHICLE_PARAMS = {
    year: 'year',
    make: 'make_name',
    model: 'model_name',
    submodel: 'submodel_name',
    cylinders: 'cylinders',
    liter: 'liter',
};

export const ELS_VEHICLE_PARAMS = {
    year: 'year',
    make: 'make',
    model: 'model',
    submodel: 'submodel',
    cylinders: 'cylinders',
    liter: 'liter',
};

export const FILTER_PARAMS = {
    toplevelcategory: 'tlc_name_list',
    category: 'cat_name_list',
    subcategory: 'scat_name_list',
    part: 'part_name',
    brand: 'brand_name',
    price: 'price',
    position: 'position',
};

export const FILTER_BOOLEAN = {
    true: 1,
    false: 0,
};

export const SORT_PARAMS = {
    'best-match': '',
    'price-low': 'ASC',
    'price-high': 'DESC',
};

export const PAGINATION_PARAMS = {
    currentpage: 'start',
    itemperpage: 'row',
};

export const ATTRIBUTE_PARAM = 'p_attr_';

export interface BreadcrumbParams {
    q: string,
    selectedPart: string,
    part: string,
    topLevelCategory: string,
    category: string
}