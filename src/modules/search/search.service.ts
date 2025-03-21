import { FastifyRequest } from "fastify";
import { getSortingDetails, getFinalSearchResponse, createFitmentFilter, formatRefinements, getNLPSearchResponse, isYMMInQuery, encodeVehicleDetails } from "./search.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { SearchRequest } from "./search.type";
import { getUserParameters, getWholesaleFilter } from "../../utils/helpers";
import decode from "../../utils/shared/decode";


const searchHandler = async (req: FastifyRequest<{ Querystring: SearchRequest }>) => {
    const userParameters = getUserParameters(req)
    const searchKeyWord = decode(decodeURIComponent(req.query.q)).replace(/%20/g, " ");
    const resultsPerPage = +(req?.query?.itemperpage || 20);
    const page = +(req?.query?.currentpage || 1)
    const { sortBy, sortOrder } = getSortingDetails(req?.query?.sort);
    const { ["currently-selected-vehicle"]: currentSelectedVehicle = "{}" } = req?.cookies || {}
    const decodedSelectedVehicle = JSON.parse(decodeURIComponent(currentSelectedVehicle).replace(/'/g, '"'));
    if (!req?.query?.vehicle && Object.keys(decodedSelectedVehicle)?.length) {
        req.query.vehicle = encodeVehicleDetails(decodedSelectedVehicle);
    }

    let doesQueryHaveYMM = false;

    if (req.query.q && isYMMInQuery(decode(req.query.q))) doesQueryHaveYMM = true;

    if (!req.query.isNERDisabled &&
        !req.query.refinements &&
        (!req.query.vehicle || (req.query.vehicle && doesQueryHaveYMM)) && // IF VEHICLE IS PRESENT AND doesQueryHasYMM IS TRUE, THEN WE WILL GO TO NLP STEP
        (sortBy ? sortBy === "relevance" : true) &&
        !req.query.wos
    ) {
        const finalResponse = await getNLPSearchResponse(
            req,
            searchKeyWord,
            resultsPerPage,
            page,
            userParameters,
            doesQueryHaveYMM,
            false,
        )
        return finalResponse
    }

    const fitmentFilter = req.query.vehicle ? createFitmentFilter(req.query.vehicle) : {};
    const refinements = req?.query?.refinements ? formatRefinements(req.query.refinements) : {}
    const filters = { ...refinements, ...fitmentFilter, ...getWholesaleFilter(req.query?.wos) }

    const force_index = req?.query?.force_index
    const constructorIO = constructorInstance(force_index);
    const response = await constructorIO.search.getSearchResults(searchKeyWord, {
        resultsPerPage,
        filters,
        page,
        sortBy,
        sortOrder,
    },
    userParameters
    );
    if (process.env.ENABLE_CONSOLE_LOG === 'true') {
        console.log(`-- payload : { searchKeyword:${searchKeyWord} resultsPerPage:${resultsPerPage} filters:${filters} page:${page} sortBy:${sortBy} sortOrder:${sortOrder} } -- user parameters : ${JSON.stringify(userParameters)}`);
    }
    // If the item returned are 0 then we make an NLP call
    const isEmptyRefinement = (obj) => Object.keys(obj).length === 0;
    if (response?.response?.results?.length === 0 && !isEmptyRefinement(response?.response?.refinements)) {
        const finalResponse = await getNLPSearchResponse(
            req,
            searchKeyWord,
            resultsPerPage,
            page,
            userParameters,
            doesQueryHaveYMM,
            true,
        )

        return finalResponse
    }

    const finalResponse = getFinalSearchResponse(req, response, searchKeyWord, false, false, userParameters, false, true)

    return finalResponse
}

export default searchHandler