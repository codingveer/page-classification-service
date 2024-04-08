import { VehicleResponse } from "../../modules/vehicle/vehicle.types";

export interface VehicleTransformerInterface {
    elsYears(result: VehicleResponse): number[]
}
export default class VehicleTransformer implements VehicleTransformerInterface {

    elsYears(result: VehicleResponse): number[] {
        const data = result?.data?._payload?.result?.getYears?.value || '';
        const years = data ? (data as string).split('|').map(year => parseInt(year, 10)) : [];
        return years;
    }

}
