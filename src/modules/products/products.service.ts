import { FastifyRequest } from "fastify";
import connectToDatabase from "../../database";
import { QueryType } from "./products.type";
import Products from "./model/product";
import { formatProductUri, getVehicleDetails } from "./products.helper";

const productsHandler = async (query: QueryType, pageData?: any) => {
    await connectToDatabase();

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
        const productDetails = await Products.find({
            'id': { $in: productIds },
        }, { _id: 0 }).exec();

        return productDetails[0]._doc
    }

    const sku = query?.sku || pageData?.attributes?.sku?.sku

    const productDetails = await Products.find({
        'sku': sku,
    }, { _id: 0 }).exec();

    if (!productDetails[0]?._doc) {
        throw Error("No Product was found")
    }

    const brand = productDetails[0]._doc.brand
    const part = productDetails[0]._doc.part

    const productUri = formatProductUri(
        vehicle,
        brand,
        part,
        sku
    )

    const response = {
        ...productDetails[0]._doc,
        productUri
    }

    return response

}

export default productsHandler;