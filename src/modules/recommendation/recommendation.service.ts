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
    const { podName } = req.params;
    
    const CIO = constructorInstance(process.env.CONSTRUCTOR_PROD_API_KEY);
    const constructorData = await CIO.recommendations.getRecommendations(podName)

    return constructorData
}

export default recommendationHandler;