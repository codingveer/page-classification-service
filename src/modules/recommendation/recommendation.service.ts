import { FastifyRequest } from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from "./recommendation.type";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { formatResponse, makeFilterParameters } from "./recommendation.helper";

const recommendationHandler = async (
    req: FastifyRequest<{
        Querystring: IRecommendationRequestQS,
        Params: IRecommendationRequestParams
    }>,
) => {
    const {
        ConstructorioID_client_id = '',
        ConstructorioID_session_id = 0
    } = req.cookies;

    const userParameters = {
        ...(ConstructorioID_session_id && {sessionId: parseInt(ConstructorioID_session_id)}),
        ...(ConstructorioID_client_id && {clientId: ConstructorioID_client_id}),
        userId: req.query.userId || '',
        userIp: req.ip,
        userAgent: req.headers['user-agent']
    }

    const parameters = makeFilterParameters(req.query, req.params.podName);
    const domain = req.query.domain || 'carparts.com'
    const itemCount = req.query.itemCount ? +req.query.itemCount + 5 : 11
    const hasVehicleFilter = !!req.query?.vehicle

    console.log('key', process.env.CONSTRUCTOR_PROD_API_KEY)

    const CIO = constructorInstance(process.env.CONSTRUCTOR_PROD_API_KEY || '');
    const constructorData = await CIO.recommendations.getRecommendations(
        req.params.podName,
        { ...parameters, numResults: itemCount },
        userParameters
    )

    console.log('response', constructorData)

    return formatResponse(constructorData, domain, itemCount, hasVehicleFilter);
}

export default recommendationHandler;
