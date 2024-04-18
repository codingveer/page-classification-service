import { autoSuggestDataMapper } from "../autoSuggest.helpers";
import { type FastifyReply, type FastifyRequest } from 'fastify'
import { AutoSuggestRequest } from "../autoSuggest.type";
import { constructorInstance } from "../../../utils/helpers/constructorInstance";
import { Section } from "@constructor-io/constructorio-node/src/types";

const popularSuggestion = async (req: FastifyRequest<{ Querystring: AutoSuggestRequest }>, reply: FastifyReply): Promise<void> => {
    if (req?.query?.q === "") {
        const size = req?.query?.size || 9
        try {
            const constructorIO = constructorInstance(process.env.CONSTRUCTOR_PROD_API_KEY || '');
            const response = await constructorIO.recommendations.getRecommendations('popular_search_suggestions', {
                numResults: size,
                section: 'Search Suggestions',
            });
            const formattedResponse = autoSuggestDataMapper(response.response.results as Section);
            return reply.code(200).send({ suggestion: formattedResponse });
        } catch (error) {
            reply.code(500).send({ error: 'Internal Server Error' });
        }
        
        return;
    }

}

export default popularSuggestion;