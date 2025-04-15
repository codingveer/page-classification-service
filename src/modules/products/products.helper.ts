import { encode } from "../../utils/shared/core/helpers";
import { seoEncode } from "../../utils/shared/seoEncode";
import { Vehicle } from "./products.type";

export const formatProductUri = (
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