export enum AllowedOpKeys {
    getYears = "getYears",
    getMakes = "getMakes",
    getModels = "getModels",
    getSubModels = "getSubModels",
    getEngines = "getEngines",
}

export enum VehicleBrowseFilterNames {
    fitment = 'fitment',
    years = "years",
    years_makes = "years_makes",
    years_makes_models = "years_makes_models",
    years_makes_models_submodels = "years_makes_models_submodels"
}

export enum SectionOptions {
    Years = "Years",
    Makes = "Makes",
    Models = "Models",
    Submodels = "Submodels",
    Engines = "Engines",
}

export interface QueryType {
    op: string;
    vehicle?: {
        year?: string,
        make?: string,
        model?: string,
        submodel?: string,
    }
    pipeDelimited?: number;
    userId?: string;
}

export interface VehicleFilter {
    filterName: string;
    filterValue: string;
    section: string | SectionOptions;
    sortBy: string;
    sortOrder: string;
}

export interface VehicleInfo {
    year: {
        id: string
    };
    make: {
        name: string
    };
    model: {
        name: string
    };
    submodel: {
        name: string
    };
    engine: {
        name: string
    };
    site: {
        name: string
    };
}

export interface VehicleResponse {
    data: VehicleResponseData
}

export interface VehicleResponseData {
    _callstatus: {
        response_time: string;
    };
    _payload: {
        result: {
            [x: string]: {
                value: string | object[];
            };
        };
        format: string;
        method: string;
    };
}

export interface YearsQuery {
    query: {
        op: AllowedOpKeys.getYears,
        pipeDelimited?: number,
        userId?: string
    },
    method?: 'GET'
    sortBy?: string;
    sortOrder?: string;
}