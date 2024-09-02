import { FastifyRequest } from "fastify";
import { getSortingDetails, getFinalSearchResponse, createFitmentFilter, createNLPFitmentFilter, formatRefinements } from "./search.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { SearchRequest } from "./search.type";
import { getUserParameters } from "../../utils/helpers";
import decode from "../../utils/shared/decode";

const searchHandler = async (req: FastifyRequest<{ Querystring: SearchRequest }>) => {
    const userParameters = getUserParameters(req)
    const searchKeyWord = decode(req.query.q.split('_').join(' '));
    let nlpFilters = {};
    const resultsPerPage = +(req?.query?.itemperpage || 20);
    const page = +(req?.query?.currentpage || 1)
    const { sortBy, sortOrder } = getSortingDetails(req?.query?.sort);

    let doesQueryHasYMM = false;
    // REGEX TO CHECK IF THE QUERY HAS MORE THAN 2 WORDS AND SEQUENCE OF EXACTLY 4 DIGITS, TRYING TO FIGURE OUT IF QUERY HAS YMM
    const regex = /(?=.*\d{4})(\w+[\s_]+){2,}\w+/;
    if (req.query.q && regex.test(req.query.q)) doesQueryHasYMM = true;

    if (!req.query.isNERDisabled &&
        !req.query.refinements &&
        (!req.query.vehicle || (req.query.vehicle && doesQueryHasYMM)) && // IF VEHICLE IS PRESENT AND doesQueryHasYMM IS TRUE, THEN WE WILL GO TO NLP STEP
        (sortBy ? sortBy === "relevance" : true) &&
        req.routerPath !== '/v2/promotions'
    ) {
        const constructorProdAPIKey = process.env.CONSTRUCTOR_PROD_API_KEY;
        const constructorIO = constructorInstance(constructorProdAPIKey)
        const nlpResponse = await constructorIO.search.getVoiceSearchResults(searchKeyWord, {
            resultsPerPage,
            page
        },
        userParameters
        )
        nlpFilters = Object.keys(nlpResponse.request.filters).length
            ? nlpResponse.request.filters : {};
        const { fitment } = nlpResponse.request.filters;
        req.query.vehicle = fitment ? createNLPFitmentFilter(fitment) : req.query.vehicle;
        req.query.q = searchKeyWord
        const finalResponse = getFinalSearchResponse(req, nlpResponse)
        return finalResponse
    }

    const fitmentFilter = req.query.vehicle ? createFitmentFilter(req.query.vehicle) : {};
    const refinements = req?.query?.refinements ? formatRefinements(req.query.refinements) : {}
    const filters = { ...refinements, ...fitmentFilter, ...nlpFilters }

    const constructorProdAPIKey = process.env.CONSTRUCTOR_PROD_API_KEY
    const constructorIO = constructorInstance(constructorProdAPIKey)
    const response = await constructorIO.search.getSearchResults(searchKeyWord, {
        resultsPerPage,
        filters,
        page,
        sortBy,
        sortOrder
    },
    userParameters
    );

    const finalResponse = getFinalSearchResponse(req, response)
    return finalResponse
}

const promotionsHandler = async (req: FastifyRequest<{ Querystring: SearchRequest }>) => {
    const userParameters = getUserParameters(req)
    const promotionsKeyWord = decode(req.query.q.split('_').join(' '));
    const resultsPerPage = +(req?.query?.itemperpage || 20);
    const page = +(req?.query?.currentpage || 1)
    const { sortBy, sortOrder } = getSortingDetails(req?.query?.sort);
    const fitmentFilter = req.query.vehicle ? createFitmentFilter(req.query.vehicle) : {};
    const refinements = req?.query?.refinements ? formatRefinements(req.query.refinements) : {}
    const filters = { ...refinements, ...fitmentFilter }
    const constructorProdAPIKey = process.env.CONSTRUCTOR_PROD_API_KEY
    const constructorIO = constructorInstance(constructorProdAPIKey)
    const response = await constructorIO.browse.getBrowseResults('promotions', promotionsKeyWord, {
        resultsPerPage,
        filters,
        page,
        sortBy,
        sortOrder
    },
    userParameters
    )

    const finalResponse = getFinalSearchResponse(req, response)
    return finalResponse
}

export {
    promotionsHandler
}

export default searchHandler