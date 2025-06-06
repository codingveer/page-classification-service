import { QueryType } from "./products.type";
import { formatProductUri, getFormattedProducts, getImageUrl, getProductPricing, getSetKitProductIds, getSkuTitle, getVehicleDetails, updateProductsRealtimePricing } from "./products.helper";
import { getFitmentModel, getProductModel } from "../../database/models";
import { getRealTimePricing, prepareIds } from "../../utils/shared/realTimePricing";
import { getStaticSavingAmount, getUpdatedPricing } from "../../utils/shared/core/helpers";
import stkProducts from "../../utils/helpers/stkProducts";
import stkVariants from "../../utils/helpers/stkVariants";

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

        const idsString = prepareIds(productIds)
        const realtimePricings = await getRealTimePricing(idsString);

        if (productDetails?.length) {
            let formattedProducts = getFormattedProducts(productDetails, vehicle);

            if (realtimePricings.length) {
                formattedProducts = updateProductsRealtimePricing(formattedProducts, realtimePricings, query)
            }
            return formattedProducts
        }

        return []
    }

    const sku = query?.sku || pageData?.attributes?.sku?.sku

    const Products = getProductModel();
    const promises = [];
    promises.push(
        Products.findOne({
            'sku': sku,
        }, { _id: 0 }).exec()
    )

    if (query?.section === "above" && vehicle) {
        const VehicleFitments = getFitmentModel();

        promises.push(
            VehicleFitments.aggregate([
                {
                    $match: { sku }
                },
                {
                    $project: {
                        _id: 0,
                        sku: 1,
                        fnote: 1,
                        titles: 1,
                        fitments: {
                            $filter: {
                                input: "$fitments",
                                as: "fitment",
                                cond: {
                                    $and: [
                                        { $eq: ["$$fitment.year", +vehicle.year] },
                                        { $eq: ["$$fitment.make", vehicle.make] },
                                        { $eq: ["$$fitment.model", vehicle.model] },
                                        (vehicle?.submodel && { $eq: ["$$fitment.submodel_name", vehicle.submodel] }),
                                        (vehicle?.cylinders && { $eq: ["$$fitment.engine_text", `${vehicle.cylinders} Cyl ${vehicle.liter}L`] }),
                                    ]
                                }
                            }
                        }
                    }
                }
            ])
        )
    }
    const [productDetails, productFitment = [{fitments:[]}]] = await Promise.all(promises);

    const fitNotes = productFitment[0]?.fitments?.map(({ year, make, model, submodel_name, engine_text, fnotes, location, vehicle_title }) => ({
        year,
        make,
        model,
        submodel: submodel_name,
        engine: engine_text,
        fnotes: productFitment[0].fnote[fnotes],
        location,
        vehicleTitle: productFitment[0].titles[vehicle_title]
    }))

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
    const realtimePrice = await getRealTimePricing(productDetails._doc.p_id);
    const existingPricingModel = getUpdatedPricing(pricing, realtimePrice);

    const updatedPriceStk = getStaticSavingAmount(
        existingPricingModel,
        productDetails,
        query?.stk,
        stkProducts,
        stkVariants,
    );

    const skuTitle = getSkuTitle(productDetails._doc, vehicle);
    const setKitProductIds = getSetKitProductIds(productDetails._doc)

    const response = {
        ...productDetails._doc,
        productUri,
        productImageUrl,
        pricing: updatedPriceStk,
        skuTitle,
        id: productDetails._doc.p_id,
        setKitProductIds,
        isUniversal: +productDetails._doc.universal,
        ...(vehicle ? { selectedVehicle: vehicle } : {}),
        upsellProductIds: productDetails._doc.upsell_productid,
        componentSkuQuantity: productDetails._doc?.kitQuantity || {},
        ...(fitNotes?.length ? { fitNotes } : {}),
    }

    return response

}

export default productsHandler;