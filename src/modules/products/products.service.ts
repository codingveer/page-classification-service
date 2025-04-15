import { FastifyRequest } from "fastify";
import connectToDatabase from "../../database";
import { QueryType } from "./products.type";
import Products from "./model/product";
import { formatProductUri } from "./products.helper";

const productsHandler = async (req: FastifyRequest<{ Querystring: QueryType }>, pageData?: any) => {
    await connectToDatabase();

    const skus = req.query?.skus
    let vehicle;

    // if(req?.query?.vehicle || (pageData?.attributes?.make && pageData?.attributes?.model && pageData?.attributes?.year)) {
    //     vehicle = {
    //         year: req?.query?.vehicle?.y
    //     }
    // }

    if (req?.query?.op === "getMultipleProducts" && skus) {
        const productDetails = await Products.find({
            'sku': skus,
        }, { _id: 0 }).exec();

        return productDetails[0]._doc
    }

    const sku = req.query?.sku || pageData?.attributes?.sku?.sku

    const productDetails = await Products.find({
        'sku': sku,
    }, { _id: 0 }).exec();

    if (!productDetails[0]?._doc) {
        throw Error("No Product was found")
    }

    const brand = productDetails[0]._doc.brand
    const part = productDetails[0]._doc.part

    const productUri = formatProductUri(
        req?.query?.vehicle,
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