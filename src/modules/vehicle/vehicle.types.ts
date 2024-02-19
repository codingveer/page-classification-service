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
    'vehicle[year]': string;
    'vehicle[make]': string;
    'vehicle[model]': string;
    'vehicle[submodel]': string;
    pipeDelimited: number;
}

export interface VehicleFilter {
    filterName: string;
    filterValue: string;
    section: string | SectionOptions;
}