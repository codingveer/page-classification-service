export enum SectionOptions {
    Years = "Years",
    Makes = "Makes",
    Models = "Models",
    Submodels = "Submodels",
    Engines = "Engines",
}

export enum AllowedOpKeys {
    getYears = "getYears",
    getMakes = "getMakes",
    getModels = "getModels",
    getSubModels = "getSubModels",
    getEngines = "getEngines",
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