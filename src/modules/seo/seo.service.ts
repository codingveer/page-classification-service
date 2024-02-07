import { FastifyRequest } from "fastify";
// import axiosInstance from "../../utils/helpers/axiosInstance";
import { ISeoRequest, OpTypes } from "./seo.type";
// import { seoDataMapper } from "./seo.helpers";
// import constructorIO from "../../utils/helpers/constructorInstance";

const seoHandler = async(req: FastifyRequest<{Querystring: ISeoRequest}>) => {
    // const response = await constructorIO.search.getSearchResults(req.query.q)
    switch(req.query.op)
    {
        case OpTypes.Parts: return {[OpTypes.Parts]:[]};
        case OpTypes.Brands: return {[OpTypes.Brands]:[]};
        case OpTypes.Makes: return {[OpTypes.Makes]:[]};
    }
    // const formattedResponse = seoDataMapper(seoSuggestions)
    // return formattedResponse
}

export default seoHandler