export interface QueryType {
    q: string;
    size?: number
    userId?: string
    force_index?: string
    vehicle?: Vehicle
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

export interface AutoSuggestConstructorResponse {
    sections: Sections;
    total_num_results_per_section: TotalNumResultsPerSection;
    result_id: string;
    request: Request;
}

export interface Request {
    page_per_section: NumSectionResultsPerPage;
    offset_per_section: NumSectionResultsPerPage;
    num_section_results_per_page: NumSectionResultsPerPage;
    term: string;
    features: { [key: string]: boolean };
    feature_variants: FeatureVariants;
    searchandized_items: NumSectionResultsPerPage;
}

export interface FeatureVariants {
    query_items: string;
    a_a_test: null;
    auto_generated_refined_query_rules: string;
    manual_searchandizing: null;
    personalization: string;
    filter_items: string;
    use_reranker_service_for_search: null;
    use_reranker_service_for_browse: null;
    use_reranker_service_for_all: null;
    custom_autosuggest_ui: null;
    disable_test_only_global_rules_search: null;
    disable_test_only_global_rules_browse: null;
}

export interface NumSectionResultsPerPage {
}

export interface Sections {
    "Search Suggestions": SearchSuggestion[];
    Products: Product[];
}

export interface Product {
    matched_terms?: string[];
    data?: ProductData;
    value?: string;
    is_slotted?: boolean;
    labels?: NumSectionResultsPerPage;
}

export interface ProductData {
    id: string;
    url: string;
    price: number;
    image_url: string;
    group_ids: string[];
    description: string;
    facets?: Facet[];
    sku: string;
    brand: string;
    isUniversal: number;
}

export interface Facet {
    name: string;
    values: string[];
}

export interface SearchSuggestion {
    matched_terms: string[];
    data: SearchSuggestionData;
    value: string;
    is_slotted: boolean;
    labels: NumSectionResultsPerPage;
}

export interface SearchSuggestionData {
    id: string;
}

export interface TotalNumResultsPerSection {
    "Search Suggestions": number;
    Products: number;
}

export interface Suggestion {
    url: string
}

export interface AutoSuggestRequest {
    q?: string;
    size?: number;
    userId?: string;
    force_index?: string
}
