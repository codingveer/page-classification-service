import { FastifyRequest } from "fastify";
import { IRecommendationRequestParams, IRecommendationRequestQS } from "./recommendation.type";
import { constructorInstance } from "../../utils/helpers/constructorInstance";

/**
 * 
 * @param req 
 * @returns 
 */
const recommendationHandler = async (
    req: FastifyRequest<{
        Querystring: IRecommendationRequestQS,
        Params: IRecommendationRequestParams
    }>,
): Promise<object> => {

    const {
        userId = '',
        term = '',
        itemId = '',
        strategy,
        filterName = '',
        filterValue = ''
    } = req.query

    const {
        CONSTRUCTOR_PROD_API_KEY: apiKey = '',
        SECURITY_TOKEN: securityToken = '',
        SERIVCE_URL: serviceUrl = ''
    } = process.env;

    const CIO = constructorInstance(
        apiKey,
        securityToken,
        serviceUrl
    );

   
    const {
        ConstructorioID_client_id,
        ConstructorioID_session_id
    } = req.cookies;

    console.log("cookies : ", req.cookies)

    const userParameters = {
        sessionId: parseInt(ConstructorioID_session_id),
        clientId: ConstructorioID_client_id,
        userId: userId,
        userIp: req.ip,
        userAgent: req.headers['user-agent']
    }
    const constructorData = await CIO.recommendations.getRecommendations(
        req.params.podName, { section: 'Products' }, userParameters
    )

    return constructorData
}

export default recommendationHandler;