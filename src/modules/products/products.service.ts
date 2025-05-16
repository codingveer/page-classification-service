import { QueryType } from "./products.type";
import { formatProductUri, getFormattedProducts, getImageUrl, getProductPricing, getSetKitProductIds, getSkuTitle, getVehicleDetails } from "./products.helper";
import { getProductModel } from "../../database/models";

const productsHandler = async (query: QueryType, pageData?: any) => {
    const productIds = query?.productIds ? JSON.parse(query.productIds) : null
    const urlVehicle = {
        make: pageData?.attributes?.make?.make_name,
        model: pageData?.attributes?.model?.model_name,
        year: pageData?.attributes?.year?.year,
        submodel: pageData?.attributes?.submodel?.submodel_name,
        cylinders: pageData?.attributes?.engine?.cylinders,
        liter: pageData?.attributes?.engine?.liter,
    }
    const vehicle = getVehicleDetails(query?.vehicle, urlVehicle)

    if (query?.op === "getMultipleProducts" && productIds) {
        const Products = getProductModel()
        const productDetails = await Products.find({
            'p_id': { $in: productIds },
        }, { _id: 0 }).exec();

        if (productDetails?.length) {
            const formattedProducts = getFormattedProducts(productDetails, vehicle);
            return formattedProducts
        }

        return []
    }

    const sku = query?.sku || pageData?.attributes?.sku?.sku

    const Products = getProductModel()
    const productDetails = await Products.findOne({
        'sku': sku,
    }, { _id: 0 }).exec();

    if (!productDetails?._doc) {
        console.error("No Product was found");
        return []
    }

    const brand = productDetails._doc.brand
    const part = productDetails._doc.part

    const productUri = formatProductUri(
        vehicle,
        brand,
        part,
        sku
    )
    const productImageUrl = getImageUrl(sku);
    const pricing = getProductPricing(productDetails._doc);
    const skuTitle = getSkuTitle(productDetails._doc, vehicle);
    const setKitProductIds = getSetKitProductIds(productDetails._doc)

    const response = {
        ...productDetails._doc,
        productUri,
        productImageUrl,
        pricing,
        skuTitle,
        id: productDetails._doc.p_id,
        setKitProductIds,
        isUniversal: +productDetails._doc.universal,
        ...(vehicle ? { selectedVehicle: vehicle } : {}),
        upsellProductIds: productDetails._doc.upsell_productid,
        componentSkuQuantity: productDetails._doc?.kitQuantity || {},
    }

    return response

}

export default productsHandler;