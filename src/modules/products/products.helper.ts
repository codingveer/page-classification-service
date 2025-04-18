import { encode } from "../../utils/shared/core/helpers";
import decode from "../../utils/shared/decode";
import { seoEncode } from "../../utils/shared/seoEncode";
import { Vehicle } from "./products.type";

const formatProductUri = (
    vehicle: Vehicle,
    brand: string,
    part: string,
    sku: string
) => {
    let productUri = ''

    if (vehicle?.make) {
        productUri = `/details/${encode(
            vehicle.make
        )}/${encode(vehicle.model)}/${encode(
            brand
        )}/${encode(part)}/${vehicle.year
            }/${vehicle.submodel
                ? encode(vehicle.submodel) + "/"
                : ""
            }${vehicle.cylinders
                ? encode(vehicle.cylinders) + "_Cyl_" + encode(vehicle.liter) + "L" + "/"
                : ""
            }${sku.toUpperCase()}.html`

        return productUri
    }

    productUri = `/${seoEncode(part)}/${seoEncode(brand)}/${sku.toLowerCase()}`;
    return productUri
}


const getVehicleDetails = (queryVehicle: Vehicle, urlVehicle: Vehicle) => {
    const vehicleDetails = {
        make: decode(queryVehicle?.make || urlVehicle?.make),
        model: decode(queryVehicle?.model || urlVehicle?.model),
        year: decode(queryVehicle?.year || urlVehicle?.year),
        submodel: decode(queryVehicle?.submodel || urlVehicle?.submodel),
        cylinders: decode(queryVehicle?.cylinders || urlVehicle?.cylinders),
        liter: decode(queryVehicle?.liter || urlVehicle?.liter),
    }

    return vehicleDetails
}

export {
    formatProductUri,
    getVehicleDetails
}