import { FastifyRequest } from "fastify";
import { getSortingDetails, getFinalSearchResponse } from "./search.helpers";
import constructorIO from "../../utils/helpers/constructorInstance";
import { SearchRequest } from "./search.type";

const searchHandler = async(req: FastifyRequest<{Querystring: SearchRequest}>) => {
    const resultsPerPage = +(req?.query?.itemsperpage || 15)
    const {sortBy, sortOrder} = getSortingDetails(req?.query?.sort);
    const page = +(req?.query?.currentpage || 1)

    const response = await constructorIO.search.getSearchResults(req.query.q, {
        resultsPerPage,
        filters: req.query.refinements,
        page,
        sortBy,
        sortOrder
    });

    const finalResponse = getFinalSearchResponse(req, response)
    return finalResponse 
}

export default searchHandler