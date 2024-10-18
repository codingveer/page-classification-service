import { FastifyRequest } from "fastify";
import { getSortingDetails, getFinalSearchResponse, createFitmentFilter, formatRefinements, getNLPSearchResponse } from "./search.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { SearchRequest } from "./search.type";
import { getUserParameters } from "../../utils/helpers";
import decode from "../../utils/shared/decode";


const searchHandler = async (req: FastifyRequest<{ Querystring: SearchRequest }>) => {
    const userParameters = getUserParameters(req)
    const searchKeyWord = decode(decodeURIComponent(req.query.q)).replace(/%20/g, " ");
    const resultsPerPage = +(req?.query?.itemperpage || 20);
    const page = +(req?.query?.currentpage || 1)
    const { sortBy, sortOrder } = getSortingDetails(req?.query?.sort);

    let doesQueryHaveYMM = false;
    // REGEX TO CHECK IF THE QUERY HAS MORE THAN 2 WORDS AND SEQUENCE OF EXACTLY 4 DIGITS, TRYING TO FIGURE OUT IF QUERY HAS YMM
    const regex = /(?=.*\d{4})(\w+[\s_]+){2,}\w+/;
    if (req.query.q && regex.test(req.query.q)) doesQueryHaveYMM = true;

    if (!req.query.isNERDisabled &&
        !req.query.refinements &&
        (!req.query.vehicle || (req.query.vehicle && doesQueryHaveYMM)) && // IF VEHICLE IS PRESENT AND doesQueryHasYMM IS TRUE, THEN WE WILL GO TO NLP STEP
        (sortBy ? sortBy === "relevance" : true)) {
        const finalResponse = await getNLPSearchResponse(
            req,
            searchKeyWord,
            resultsPerPage,
            page,
            userParameters,
            doesQueryHaveYMM
        )
        /* FOR DEBUGGING, SHOULD BE REMOVED START */
        finalResponse["userIp"] = req.ip
        finalResponse['userParameters'] = userParameters
        finalResponse['test'] = {"req.headers['x-forwarded-for']" : req.headers['x-forwarded-for'], "req.socket.remoteAddress" : req.socket.remoteAddress}
        /* FOR DEBUGGING, SHOULD BE REMOVED END */
        return finalResponse
    }

    const fitmentFilter = req.query.vehicle ? createFitmentFilter(req.query.vehicle) : {};
    const refinements = req?.query?.refinements ? formatRefinements(req.query.refinements) : {}
    const filters = { ...refinements, ...fitmentFilter }

    const force_index = req?.query?.force_index
    const constructorIO = constructorInstance(force_index);
    const response = await constructorIO.search.getSearchResults(searchKeyWord, {
        resultsPerPage,
        filters,
        page,
        sortBy,
        sortOrder
    },
    userParameters
    );

    // If the item returned are 0 then we make an NLP call
    if (response?.response?.results?.length === 0) {
        const finalResponse = await getNLPSearchResponse(
            req,
            searchKeyWord,
            resultsPerPage,
            page,
            userParameters,
            doesQueryHaveYMM,
            true
        )

        /* FOR DEBUGGING, SHOULD BE REMOVED START */
        finalResponse["userIp"] = req.ip
        finalResponse['userParameters'] = userParameters
        finalResponse['test'] = {"req.headers['x-forwarded-for']" : req.headers['x-forwarded-for'], "req.socket.remoteAddress" : req.socket.remoteAddress}
        /* FOR DEBUGGING, SHOULD BE REMOVED END */


        return finalResponse
    }

    const finalResponse = getFinalSearchResponse(req, response, searchKeyWord)

    /* FOR DEBUGGING, SHOULD BE REMOVED START */
    finalResponse["userIp"] = req.ip
    finalResponse['userParameters'] = userParameters
    finalResponse['test'] = {"req.headers['x-forwarded-for']" : req.headers['x-forwarded-for'], "req.socket.remoteAddress" : req.socket.remoteAddress}
    /* FOR DEBUGGING, SHOULD BE REMOVED END */

    return finalResponse
}

export default searchHandler