export interface QueryType {
    op: string;
    'vehicle[year]':string;
    'vehicle[make]':string;
    'vehicle[model]':string;
    'vehicle[submodel]':string;
}

export interface VehicleFilter {
    filterName: string;
    filterValue: string;
    section: string;
}