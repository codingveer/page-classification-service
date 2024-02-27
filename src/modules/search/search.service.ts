import { FastifyRequest } from "fastify";
import { getSortingDetails, getFinalSearchResponse, createFitmentFilter } from "./search.helpers";
import constructorIO from "../../utils/helpers/constructorInstance";
import { SearchRequest } from "./search.type";

const searchHandler = async(req: FastifyRequest<{Querystring: SearchRequest}>) => {
    const resultsPerPage = +(req?.query?.itemsperpage || 15)
    const {sortBy, sortOrder} = getSortingDetails(req?.query?.sort);
    const page = +(req?.query?.currentpage || 1)
    const fitmentFilter = req?.query?.vehicle ? createFitmentFilter(req.query.vehicle) : {}
    const refinements = req?.query?.refinements ?  req.query.refinements : {}
    const filters = {...refinements, ...fitmentFilter}

    const response = await constructorIO.search.getSearchResults(req.query.q, {
        resultsPerPage,
        filters,
        page,
        sortBy,
        sortOrder
    });

    const finalResponse = getFinalSearchResponse(req, response)
    return finalResponse 
}

export default searchHandler