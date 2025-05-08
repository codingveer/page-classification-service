import { ProductSchema, VehicleFitmentSchema } from "../schema";
import { getLiveData } from "../lib/liveStore";
import { getModelForCollection } from "../utils/getModelCollection";

const getProductModel = () => {
    const { catalogName } = getLiveData();
    if (catalogName) {
        return getModelForCollection(ProductSchema, catalogName, 'Products');
    }
    return null;
}

const getFitmentModel = () => {
    const { fitmentName } = getLiveData();
    if (fitmentName) {
        return getModelForCollection(VehicleFitmentSchema, fitmentName, 'Fitments');
    }
    return null;
}

const getPageTypeModel = () => {
    const { fitmentName } = getLiveData();
    if (fitmentName) {
        return getModelForCollection(VehicleFitmentSchema, fitmentName, 'Fitments');
    }
    return null;
}

export {
    getProductModel,
    getFitmentModel,
    getPageTypeModel
}