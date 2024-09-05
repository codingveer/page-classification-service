import { FastifyRequest } from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from "./recommendation.type";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { formatResponse, makeFilterParameters } from "./recommendation.helper";
import { getUserParameters } from "../../utils/helpers";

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

    const CIO = constructorInstance(process.env.CONSTRUCTOR_STAGE_API_KEY || '');
    const constructorData = await CIO.recommendations.getRecommendations(
        req.params.podName,
        { ...parameters, numResults: itemCount },
        userParameters,
        networkParameters
    )

    return formatResponse(constructorData, domain, itemCount, hasVehicleFilter);
}

export default recommendationHandler;
