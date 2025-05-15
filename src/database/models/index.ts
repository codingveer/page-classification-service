import { ProductSchema, VehicleFitmentSchema, PageTypeSchema } from "../schema";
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
    const { pageTypeName } = getLiveData();
    if (pageTypeName) {
        return getModelForCollection(PageTypeSchema, pageTypeName, 'pageType');
    }
    return null;
}

export {
    getProductModel,
    getFitmentModel,
    getPageTypeModel
}