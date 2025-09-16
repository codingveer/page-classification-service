import { encode, getStaticSavingAmount, getUpdatedPricing } from "../../utils/shared/core/helpers";
import decode from "../../utils/shared/decode";
import { seoEncode } from "../../utils/shared/seoEncode";
import { Vehicle } from "./products.type";
import CONSTANTS from "../../utils/shared/configs/services/constant";
import _ from "lodash"
import stkProducts from "../../utils/helpers/stkProducts";
import stkVariants from "../../utils/helpers/stkVariants";
import { getProductVehicleTitle } from "../pages/pages.helper";
import { productConstants } from "../../utils/data/product-constants";
import attrSequence from './attrSequence.json';

const formatProductUri = (
    brand: string,
    part: string,
    sku: string
) => `/${seoEncode(part)}/${seoEncode(brand)}/${sku.toLowerCase()}`;


const getVehicleDetails = (queryVehicle: Vehicle, urlVehicle: Vehicle) => {
    const vehicleDetails = {
        make: decode(queryVehicle?.make || urlVehicle?.make),
        model: decode(queryVehicle?.model || urlVehicle?.model),
        year: decode(queryVehicle?.year || urlVehicle?.year),
        submodel: decode(queryVehicle?.submodel || urlVehicle?.submodel),
        cylinders: decode(queryVehicle?.cylinders || urlVehicle?.cylinders),
        liter: decode(queryVehicle?.liter || urlVehicle?.liter),
    }

    return vehicleDetails.year && vehicleDetails.make && vehicleDetails.model ? vehicleDetails : null
}

const getImageUrl = (sku: string) => {
    const url = `${CONSTANTS.IMAGE_URL}${sku.toLowerCase()}_1.jpg`

    return url
}

const getFormattedProducts = (products: any, vehicle?: Vehicle, pageData?: any) => {
    const formattedProducts = products.map((product, index) => {
        const brand = product.brand;
        const part = product.part;
        const sku = product.sku;

        const productUri = formatProductUri(
            brand,
            part,
            sku
        )

        const productImageUrl = getImageUrl(product.sku)
        const pricing = getProductPricing(product);
        const skuTitle = getSkuTitle(product, vehicle, product.fitNotes);
        const setKitProductIds = getSetKitProductIds(product);
        const tools = getTools(product?.tools);
        const id = product.p_id;
        const productAttributes = formatProductAttributes({
            attr: JSON.parse(product?.attr || "{}"),
            Location: product.Location,
            part: product.part,
            brand: product.brand,
            fitnote: [],
            allFnotes: []
        }, true);
        product.isVehicleFit = false;
        product.hasFitNote = false;
        if (!vehicle && pageData && !pageData?.externalCall) {
            product.selectedVehicle = {
                "cylinders": "",
                "liter": "",
                "make": "",
                "model": "",
                "submodel": "",
                "year": ""
            }
        }

        if (product?.fitNotes?.length) {
            product.isVehicleFit = true;
            product.hasFitNote = product.fitNotes.some(item => {
                if (item.fnotes) {
                    return true;
                }
            })

            productAttributes["Location"] = product?.fitNotes[0]?.location || productAttributes["Location"];
            if (product?.fitNotes[0].fnotes) {
                (productAttributes as any).Fitnotes = product?.fitNotes[0].fnotes;
            }
        }

        const selectedVehicle = getSelectedVehicle(vehicle)

        deleteExtraAttributes(product)
        delete product?.fitNotes;

        const finalResponse = {
            seRequired: false,
            ...product,
            productUri,
            productImageUrl,
            publishChannelId: (product.publishChannelId ?? 0).toString(),
            isKit: +product.isKit,
            id,
            pricing,
            skuTitle,
            setKitProductIds,
            isUniversal: !!+product.universal,
            ...(vehicle ? { selectedVehicle } : {}),
            upsellProductIds: product.upsell_productid ? product.upsell_productid : [],
            componentSkuQuantity: product?.componentSkuQuantity ? JSON.parse(product.componentSkuQuantity) : {},
            topLevelCategory: product?.topLevelCategory[0] || '',
            tools: tools ? tools : [],
            productAttributes,
            kitType: String(product.kitType),
            upsellSetKitProductIds: product.upsellSetKitProductIds ? product.upsellSetKitProductIds : [],
            merchPart: product?.merch_part ? product.merch_part : [],
            fitNotes: product?.fitNotes?.length ? product.fitNotes : [],
            ...productConstants
        }

        removeAttributesFromSetKitCall(finalResponse);

        return finalResponse
    })

    return formattedProducts
}

const updateProductsRealtimePricing = (products, realtimePricings = [], query, pageData) => {
    const formattedProducts = products.map(product => {

        const realtimePrice = realtimePricings[product.p_id];
        const existingPricingModel = getUpdatedPricing(product.pricing, realtimePrice);

        let updatedPriceStk = getStaticSavingAmount(
            existingPricingModel,
            product,
            query?.stk,
            stkProducts,
            stkVariants,
        );

        if (!pageData?.externalCall) {
            updatedPriceStk = toSnakeCaseString(updatedPriceStk);
        }

        return {
            ...product,
            pricing: updatedPriceStk,
        }
    })

    return formattedProducts
}

const transformProductAttributes = (attributes) => {
    const productAttributes = [];

    Object.entries(attributes).forEach(([key, attribute]) => {
        productAttributes.push({
            label: key,
            value: attribute,
        });
    });

    return productAttributes;
}

const formatProductAttributes = ({ attr, Location, part, brand, fitnote, allFnotes }, isMultipleProductOperation = false) => {
    const productAttr = {};

    // Replace "&58;" with ":" (INS-351)
    if (attr.hasOwnProperty("Prop65Warning")) {
        attr["Prop65Warning"] = attr["Prop65Warning"].replace(/&58;/g, ":");
        attr["Prop 65 Warning"] = attr["Prop65Warning"];
        delete attr["Prop65Warning"];
    }

    if (attr.hasOwnProperty("RebateAvailable")) {
        // UPWA-4503
        attr["RebateAvailable"] = attr["RebateAvailable"].replace(/&58;/g, ":");
    }

    if (attr.hasOwnProperty("ReplacesDPINumber")) {
        attr["Replaces DPI Number"] = attr["ReplacesDPINumber"].replace(/&58;/g, ":");
        delete attr["ReplacesDPINumber"];
    }



    if (attr.hasOwnProperty("ReplacesOENumber")) {
        attr["Replaces OE Number"] = attr["ReplacesOENumber"];
        delete attr["ReplacesOENumber"];
    }

    // Add fit note in product attributes
    if (fitnote && allFnotes && Object.keys(fitnote).length > 0 && Object.keys(allFnotes).length > 0) {
        attr.fitnotes = allFnotes;
    }

    // Remove AnticipatedShipOutTime and AutoExtending fields
    delete attr["AnticipatedShipOutTime"];
    delete attr["AutoExtending"];

    // Remove "-" values from Location
    Location = (Location || []).filter(item => item !== "-");

    // Add location field in product attributes object
    if (Location.length > 0) {
        productAttr["Location"] = Location.join(", ");
    }

    // Remove attributes with "other" value (case-insensitive)
    attr = Object.entries(attr).reduce((res, [key, value]) => {
        return String(value).toLowerCase() !== "other"
            ? { ...res, [key]: value }
            : res;
    }, {});

    // Convert keys to Start Case
    const toStartCase = (str) =>
        str
            .replace(/([a-z])([A-Z])/g, "$1 $2") // camelCase to space-separated
            .replace(/[_-]/g, " ")              // underscore/dash to space
            .replace(/\s+/g, " ")               // remove extra spaces
            .replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());

    const productAttrWithoutOther = Object.fromEntries(
        Object.entries(attr).map(([key, value]) => {
            if (key === "Replaces OE Number") {
                return [key, value]
            }
            if (key === "Replaces DPI Number") {
                return [key, value]
            }

            return [toStartCase(key), value]
        })
    );

    // Add part and brand links
    const mergedProductAttr = {
        Part: `<a href="/${seoEncode(part)}" target="_blank">${part}</a>`,
        Brand: `<a href="/${seoEncode(brand)}" target="_blank">${brand}</a>`,

        ...productAttr,
        ...productAttrWithoutOther,
    };

    const { Part, Brand, ...restAttrs } = mergedProductAttr;
    const reorderedRestAttrs = reorderProductAttributesAsPerGlobalSequence(restAttrs, part);
    const hasLocation = Boolean(productAttr["Location"]);
    const finalProductAttr = { Part, Brand, ...(hasLocation ? { "Location": productAttr["Location"] } : {}), ...reorderedRestAttrs };

    const test = isMultipleProductOperation ? finalProductAttr : transformProductAttributes(finalProductAttr);
    return test;
};

const reorderProductAttributesAsPerGlobalSequence = (productAttributesOG, part) => {
    const productAttributes = {};
    Object.entries(productAttributesOG).forEach(([key, value]) => {
        const newKey = key.replace(/[^A-Z0-9]/gi, "");
        productAttributes[newKey] = value;
    });

    if (!_.isEmpty(productAttributes)) {
        // global sequence from config
        const globalSequence = _.cloneDeep(attrSequence[part] || {});

        // convert into required casing
        const caseConvertedGlobalSequenceKeys = _.map(
            _.values(_.invert(globalSequence)),
            (item) => _.replace(item, /[^A-Z0-9]/gi, "")
        );

        const reorderedAttr = {};
        for (const key of caseConvertedGlobalSequenceKeys) {
            if (productAttributes[key] !== undefined) {
                reorderedAttr[key] = productAttributes[key];
            }
        }
        // Add missing attributes at the end as before
        for (const [key, value] of Object.entries(productAttributes)) {
            if (!Object.prototype.hasOwnProperty.call(reorderedAttr, key)) {
                reorderedAttr[key] = value;
            }
        }

        // once reordering is done, find the original keys from productAttributesOG and replace in reorderedAttr
        const keyMap = {};
        Object.keys(productAttributesOG).forEach(k => {
            keyMap[k.replace(/[^A-Z0-9]/gi, "")] = k;
        });

        const finalReorderedAttr = {};
        Object.entries(reorderedAttr).forEach(([key, value]) => {
            const originalKey = keyMap[key];
            if (originalKey) {
                finalReorderedAttr[originalKey] = value;
            } else {
                finalReorderedAttr[key] = value;
            }
        });

        return finalReorderedAttr;
    }

    return {};
};

const config = {
    name: "carparts.com",
    title: "cp",
    shipping: "sh",
    handling: "han",
    warranty: "wp4",
    listPrice: "lp4",
    warrantyProductPrice: "wpp4",
    price: "p4",
}

const getProductPricing = (product) => {
    const savePrice = product.listprice[config.listPrice] - product.price[config.price];
    const map = 0.00
    return {
        regularPrice: _.toString(_.round(product.price[config.price], 2).toFixed(2)),
        saveAmount:
            product.listprice[config.listPrice] > product.price[config.price]
                ? _.toString(
                    _.round(
                        product.listprice[config.listPrice] - product.price[config.price],
                        2
                    ).toFixed(2)
                )
                : "0.00",
        savePercent:
            savePrice > 0
                ? _.toString(
                    _.round(
                        (savePrice / product.listprice[config.listPrice]) * 100,
                        2
                    ).toFixed(2)
                )
                : "0.00",
        listPrice:
            map > product.listprice[config.listPrice]
                ? _.toString(_.round(map, 2).toFixed(2))
                : _.toString(_.round(product.listprice[config.listPrice], 2).toFixed(2)),
        shipping: _.toString(_.round(product.shipping[config.shipping], 2).toFixed(2)),
        handling: product?.handling?.[config.handling] ? _.toString(_.round(product.handling[config.handling], 2).toFixed(2)) : "0.00",
        specialPrice:
            map > product.listprice[config.listPrice]
                ? 1
                : product?.specialPrice ? _.toString(_.round(product.specialPrice, 2).toFixed(2)) : 0, // Need to update once field added in elastic
        corePrice: product?.core ? _.toString(_.round(product.core, 2).toFixed(2)) : 0, // Need to update once field added in elastic
        shippingFactor: product?.shipping_factor ? _.toString(_.round(product.shipping_factor, 2).toFixed(2)) : 0,
    };
}

const getSkuTitle = (product, vehicle, fitNotes?: any) => {
    const skuTitle = product.title.cp;
    if ((+product.universal === 1 || (product.isPlBrand === false && !vehicle)) && !skuTitle.includes(product.mfrNumber)) {
        return product.mfrNumber + ' ' + skuTitle
    }

    if (vehicle && (fitNotes?.length || vehicle.year.includes("-"))) {
        let title = getProductVehicleTitle(vehicle) + " - "

        if (vehicle.engine || (vehicle.cylinders && vehicle.liter)) {
            title += fitNotes?.[0]?.vehicleTitle
        } else {
            title += skuTitle
        }
        return title
    }

    return skuTitle
}

const getSetKitProductIds = (product) => {
    const setKitProductIds = Object.values(JSON.parse(product?.setKitProductId || "{}"))

    return setKitProductIds
}

const getConditionsForFitments = (vehicle: Vehicle) => {
    const conditions: any[] = [
        { $eq: ["$$fitment.year", +vehicle.year] },
        { $eq: ["$$fitment.make", vehicle.make] },
        { $eq: ["$$fitment.model", vehicle.model] }
    ];

    if (vehicle?.submodel) {
        conditions.push({
            $or: [
                { $eq: ["$$fitment.submodel_name", vehicle.submodel] },
                { $eq: ["$$fitment.submodel_name", "*"] }
            ]
        });
    }

    if (vehicle?.cylinders && vehicle?.liter) {
        const engineText = `${vehicle.cylinders} Cyl ${vehicle.liter}L`;
        conditions.push({
            $or: [
                { $eq: ["$$fitment.engine_text", engineText] },
                { $eq: ["$$fitment.engine_text", "*"] }
            ]
        });
    }

    return conditions;
}

const getTools = (toolsInfo) => {
    if (!toolsInfo) {
        return null
    }

    const tools = [];
    toolsInfo.forEach(tool => {
        const data = tool.split(":")[1];
        tools.push(data)
    })

    return tools
}

const deleteExtraAttributes = (product) => {
    delete product?.attr;
    delete product?.p_id;
    delete product?.brandId;
    delete product?.brandpart;
    delete product?.dropshipStock;
    delete product?.handling;
    delete product?.has_position_on_title;
    delete product?.interchange_product_id;
    delete product?.isPrimary;
    delete product?.merchFilter_part;
    delete product?.Location;
    delete product?.pc_body;
    delete product?.rank;
    delete product?.recommended_product_id;
    delete product?.setKitProductId;
    delete product?.title;
    delete product?.totalRev;
    delete product?.price;
    delete product?.shipping;
    delete product?.warranty_price;
    delete product?.listprice;
}

const toSnakeCaseString = (obj: Record<string, any>): Record<string, string> => {
    const result: Record<string, string> = {};
    Object.entries(obj).forEach(([key, value]) => {
        const snakeKey = key
            .replace(/([A-Z])/g, '_$1') // insert _ before capitals
            .replace(/^_/, '')          // remove leading underscore if present
            .toLowerCase();
        result[snakeKey] = String(value.toFixed(2));
    });
    return result;
}

const getSeRequiredAttributes = (fitments, product, vehicle, submodel_name, engine_text) => {
    // Determine seRequired for this fitment
    if (fitments?.length) {
        // If vehicle doesn't have submodel and this fitment's submodel is not "*"
        if (!vehicle.submodel && submodel_name !== "*") {
            product.seRequired = true;
        }
        // If vehicle has year, make, model, cylinders, liter and this fitment's engine is not "*"
        else if (
            !vehicle?.cylinders && !vehicle?.liter &&
            engine_text !== "*"
        ) {
            product.seRequired = true;
        } else if (!product.seRequired) {
            product.seRequired = false;
        }
    }
}

const removeAttributesFromSetKitCall = (product) => {
    delete product.upsell_productid
    delete product.ship_code
    delete product.shipping_factor
    delete product.core
    delete product.freeShipping
    delete product.isPla
    delete product.isSetKit
    delete product.merch_part
    delete product.preload
    delete product.questions
    delete product.repairTools
    delete product.retailprice
    delete product.reviews
    delete product.skuMoverRank
    delete product.stockshipStock
    delete product.totalStock
    delete product.universal
    // delete product.pricingStatusId
    delete product.highlights
}

const getSelectedVehicle = (vehicle: Vehicle | null): Vehicle | null => {
    if (!vehicle) {
        return null;
    }

    const selectedVehicle: Partial<Vehicle> = {};

    Object.entries(vehicle).forEach(([key, value]) => {
        if (value) {
            selectedVehicle[key as keyof Vehicle] = value;
        }
    });

    return Object.keys(selectedVehicle).length > 0 ? selectedVehicle as Vehicle : null;
};

export {
    formatProductUri,
    getVehicleDetails,
    getImageUrl,
    getFormattedProducts,
    transformProductAttributes,
    formatProductAttributes,
    getProductPricing,
    getSkuTitle,
    getSetKitProductIds,
    updateProductsRealtimePricing,
    getConditionsForFitments,
    getTools,
    toSnakeCaseString,
    getSeRequiredAttributes,
    reorderProductAttributesAsPerGlobalSequence
}