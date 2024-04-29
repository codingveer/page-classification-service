import { FastifyRequest } from "fastify";
import { getSortingDetails, getFinalSearchResponse, createFitmentFilter, createNLPFitmentFilter, formatRefinements } from "./search.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { SearchRequest } from "./search.type";

const searchHandler = async(req: FastifyRequest<{Querystring: SearchRequest}>) => {
    let searchKeyWord = req.query.q.split('_').join(' ');
    let nlpFilters = {};

    if (!req.query.isNERDisabled && !req.query.refinements && !req.query.vehicle) {
        const constructorDevAPIKey = process.env.CONSTRUCTOR_DEV_API_KEY;
        const constructorIO = constructorInstance(constructorDevAPIKey)
        const nlpResponse = await constructorIO.search.getVoiceSearchResults(searchKeyWord)
        nlpFilters = Object.keys(nlpResponse.request.filters).length
            ? nlpResponse.request.filters : {};
        const { fitment } = nlpResponse.request.filters;
        req.query.vehicle = fitment ? createNLPFitmentFilter(fitment) : req.query.vehicle;
        searchKeyWord = nlpResponse.request.term;
        req.query.q = nlpResponse.request.term
        const finalResponse = getFinalSearchResponse(req, nlpResponse)
        return finalResponse 
    }

    const resultsPerPage = +(req?.query?.itemperpage || 20)
    const {sortBy, sortOrder} = getSortingDetails(req?.query?.sort);
    const page = +(req?.query?.currentpage || 1)
    const fitmentFilter = req.query.vehicle ? createFitmentFilter(req.query.vehicle) : {};
    const refinements = req?.query?.refinements ?  formatRefinements(req.query.refinements) : {}
    const filters = {...refinements, ...fitmentFilter, ...nlpFilters}

    const constructorProdAPIKey = process.env.CONSTRUCTOR_PROD_API_KEY
    const constructorIO = constructorInstance(constructorProdAPIKey)
    const response = await constructorIO.search.getSearchResults(searchKeyWord, {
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