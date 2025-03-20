export interface SearchResponse {
    response?: Response;
    result_id?: string;
    request?: Request;
}

export interface Request {
    num_results_per_page?: number;
    sort_by?: string;
    sort_order?: string;
    term?: Term;
    page?: number;
    fmt_options?: FmtOptions;
    section?: string;
    features?: { [key: string]: boolean };
    feature_variants?: FeatureVariants;
    searchandized_items?: SearchandizedItems;
}

export interface FeatureVariants {
    query_items?: string;
    a_a_test?: null;
    auto_generated_refined_query_rules?: string;
    manual_searchandizing?: null;
    personalization?: string;
    filter_items?: string;
    use_reranker_service_for_search?: null;
    use_reranker_service_for_browse?: null;
    use_reranker_service_for_all?: null;
    custom_autosuggest_ui?: null;
    disable_test_only_global_rules_search?: null;
    disable_test_only_global_rules_browse?: null;
}

export interface FmtOptions {
    groups_start?: string;
    groups_max_depth?: number;
    show_hidden_facets?: boolean;
    show_hidden_fields?: boolean;
    show_protected_facets?: boolean;
}

export interface SearchandizedItems {
}

export interface Term {
    Brake?: string;
    Brakes?: string;
}

export interface Response {
    result_sources?: ResultSources;
    facets?: ResponseFacet[];
    groups?: Group[];
    results?: Result[];
    sort_options?: SortOption[];
    refined_content?: string[];
    total_num_results?: number;
    features?: Feature[];
}

export interface ResponseFacet {
    display_name: string;
    name: string;
    type?: Type;
    options: Option[];
    hidden?: boolean;
    data?: SearchandizedItems;
    status?: SearchandizedItems;
    min?: number;
    max?: number;
}

export interface Option {
    status?: string;
    count: string;
    display_name: string;
    value: string;
    data?: SearchandizedItems | null;
    range?: Array<number | string>;
}

export interface Type {
    Multiple?: string;
    Range?: string;
}

export interface Feature {
    feature_name?: string;
    display_name?: string;
    enabled?: boolean;
    variant?: Variant | null;
}

export interface Variant {
    name?: string;
    display_name?: string;
}

export interface Group {
    group_id?: string;
    display_name?: string;
    count?: number;
    data?: SearchandizedItems;
    children?: Group[];
    parents?: Parent[];
}

export interface Parent {
    display_name?: string;
    group_id?: string;
}

export interface ResultSources {
    token_match?: Match;
    embeddings_match?: Match;
}

export interface Match {
    count?: number;
}

export interface Result {
    matched_terms?: Term[];
    data: Data;
    value: string;
    is_slotted: boolean;
    labels: SearchandizedItems;
}

export interface DynamicObject {
    [key: string]: string
}

export interface Data {
    id: string;
    url: string;
    price: number;
    part: string;
    sku: string;
    brand: string;
    image_url: string;
    sku_title: string;
    group_ids: string[];
    description: string;
    facets: DataFacet[];
    productdetails: Productdetails;
    value?: string;
    mfrNumber: string;
    isUniversal: string;
    pricing: ActualPriceCasing;
    af_text?: DynamicObject[];
    fitnote?: DynamicObject[];
    vehicle_titles: VehicleTitles;
}



export interface DataFacet {
    name: string;
    values: string[] | number[];
}

export interface Name {
    Brand?: string;
    Price?: string;
}

export interface Productdetails {
    Series?: Series;
    Warranty?: Warranty;
    QuantitySold?: QuantitySold;
    Prop65Warning?: string;
    AnticipatedShipOutTime?: AnticipatedShipOutTime;
    Condition?: string;
    ProductFit?: ProductFit;
    Adjustability?: string;
    RecommendedUse?: string;
    ReplacesOENumber?: string;
    InterchangePartNumber?: string;
    Material?: string;
    Type?: string;
    Notes?: string;
    Includes?: string;
    DiscFinish?: string;
    DiscDesign?: string;
}

export interface AnticipatedShipOutTime {
    The1516BusinessDays?: string,
    The23BusinessDays?: string,
}

export interface ProductFit {
    DirectFit?: string,
}

export interface QuantitySold {
    SoldIndividually?: string,
    The1ArmSet?: string,
    The2WheelSet?: string,
}

export interface Series {
    BeckArnleyOEReplacement?: string;
    OEReplacementSeries?: string;
}

export interface Warranty {
    The1YearOr12000MileBeckArnleyLimitedWarranty?: string;
    The1YearOr12000MileCrownLimitedWarranty?: string;
    The3YearOr50000MileBeckArnleyLimitedWarranty?: string;
}

export interface SortOption {
    sort_by?: string;
    display_name?: string;
    sort_order?: string;
    status?: string;
}

export interface SearchRequest {
    q: string;
    refinements?: FacetType;
    size?: number;
    itemperpage?: string;
    currentpage?: string;
    sort?: string;
    vehicle?: Vehicle
    wos?: string
    isNERDisabled?: boolean;
    domain?: string;
    userId?: string;
    op?: string;
    force_index?: string
}

interface Ifilters {
    filters: {
        wholesale: number
    }
    isNERDisabled?: boolean;
    domain?: string;
}

export interface FacetType {
    [key: string]: string;
}

export interface ItemResponse {
    id?: string;
    productImageUrl?: string;
    skuTitle?: string;
    productUri?: string;
    topLevelCategory?: string;
    category?: string;
    subCategory?: string;
    part?: string;
    sku?: string;
    brand?: string;
    pricing?: Pricing;
    productAttributes?: ProductAttribute[];
    fitNotes?: Vehicle[] | []
    value?: string;
    mfrNumber?: string;
    isUniversal?: boolean;
    isPlBrand?: boolean;
    hasFitNote?: boolean;
    seRequired?: boolean;
}

export interface Vehicle {
    engine?: string;
    make?: string;
    model?: string;
    submodel?: string;
    year?: string;
    cylinders?: string;
    liter?: string;
}

export interface Pricing {
    regularPrice: number;
    corePrice: number;
    handling: number;
    listPrice: number;
    saveAmount: number;
    savePercent: number;
    shipping: number;
    shippingFactor: number;
    specialPrice: number;
}

export interface ActualPriceCasing {
    handling: string;
    shipping: string;
    core_price: string;
    list_price: string;
    save_amount: number;
    special_price: string;
    regular_price: string;
    shipping_factor: string;
    save_percent: string;
}

export interface ProductAttribute {
    label?: string;
    value?: string;
}

export interface SelectedRefinement {
    link: string,
    name: string,
    treat: string,
    value: string
}

export interface AvailableRefinement {
    text: string,
    numRec: string,
    value: string,
    link: string;
    isFilterSelected: boolean
    facetDisplayName: string;
}

export interface AvailableSection {
    name: string;
    values: AvailableRefinement[];
}

export interface Refinement {
    selected: SelectedRefinement[];
    available: AvailableSection[];
}

export interface VehicleFilter extends Partial<Vehicle> {
    cylinders?: string;
    liter?: string
}

export enum VehicleFields {
    YEAR = 'year',
    MAKE = 'make',
    MODEL = 'model',
    SUB_MODEL = 'submodel',
    CYLINDERS = 'cylinders',
    LITER = 'liter'
}

export interface Fitnotes {
    fnotes?: string;
    engine?: string;
    submodel?: string;
    year: string;
    make: string;
    model: string;
}
export interface Product {
    items: ItemResponse[];
    refinements: {
        available: AvailableSection[];
        selected: SelectedRefinement[];
    };
    resultCount: number;
    pagination: {
        numberOfPages: number;
        currentPage: number;
        productsPerPage: number;
    };
    sortBy: string;
    selectedPart: string;
    selectedBrand: string;
    selectedKeyword: string;
    selectedVehicle: Vehicle;
    vehicleKeyword: boolean;
    allUniversal: string | boolean;
    searchKeyword: string;
    isVehicleFit: boolean;
    productIds: string[];
    redirect?: { value: string }
    userIp?: string;
    userParameters?: object;
}
export interface ProductResponse {
    data: {
        products: Product
    }
}

interface IQuerystring {
    q: string;
    wos?: string
}

export interface UserParameters {
    userId: string;
    userIp: string;
    userAgent: string;
    clientId: string;
    sessionId: number;
}

export interface SegmentInfo {
    isValid: boolean,
    segment: object
}

export type {
    Ifilters,
    IQuerystring,
}

export interface VehicleTitles  {
    titles: {
        [key: string] : string
    },
    vehicles: {
        [key: string] : string
    }
}
