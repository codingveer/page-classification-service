export interface QueryType {
    op?: string;
    sku?: string;
    brand?: string;
    skus?: string;
    size?: number
    userId?: string
    force_index?: string
    vehicle?: Vehicle;
    offset?: number;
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

export interface VehicleData {
    years: string[];
    ids: { [year: string]: string }; // Object where keys are years and values are fitNoteIds
    locations: { [year: string]: string };
    vehicleTitles: { [year: string]: string };
}

export interface FitmentResponse {
    total_vehicle_fitments: any;
    vehicle_fitments: any;
    seRequired?: boolean | null;
    fitNotes?: any[];
}
