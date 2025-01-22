import { FastifyRequest } from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from "./recommendation.type";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { formatResponse, makeFilterParameters } from "./recommendation.helper";
import { getUserParameters } from "../../utils/helpers";
import { getUserSegment } from "../search/search.helpers";

const recommendationHandler = async (
    req: FastifyRequest<{
        Querystring: IRecommendationRequestQS,
        Params: IRecommendationRequestParams
    }>,
) => {
    const userParameters = getUserParameters(req)
    const timeout = parseInt(process.env.RECOMMENDATION_CLIENT_TIMEOUT) || 4000
    const networkParameters = {
        timeout: timeout
    }

    const parameters = makeFilterParameters(req.query);
    const domain = req.query.domain || 'carparts.com'
    const itemCount = req.query.itemCount ? +req.query.itemCount + 5 : 11
    const hasVehicleFilter = !!req.query?.vehicle
    const segmentInfo = getUserSegment(req.query?.vehicle)

    const force_index = req?.query?.force_index
    const constructorIO = constructorInstance(force_index);
    const constructorData = await constructorIO.recommendations.getRecommendations(
        req.params.podName,
        {
            ...parameters,
            numResults: itemCount,
            ...(segmentInfo?.isValid ? segmentInfo?.segment : {})
        },
        userParameters,
        networkParameters
    )
    const dataParameters = { ...parameters, numResults: itemCount }
    if (process.env.ENABLE_CONSOLE_LOG === 'true') {
        console.log(`-- payload : { ${req.params.podName} ${JSON.stringify(dataParameters)} } -- user parameters : ${JSON.stringify(userParameters)} -- network parameters : ${networkParameters}`);
    }
    return formatResponse(constructorData, domain, itemCount, hasVehicleFilter);
}

export default recommendationHandler;
