import { autoSuggestDataMapper } from "../autoSuggest.helpers";
import { type FastifyReply, type FastifyRequest } from 'fastify'
import { AutoSuggestRequest } from "../autoSuggest.type";
import { constructorInstance } from "../../../utils/helpers/constructorInstance";
import { Section } from "@constructor-io/constructorio-node/src/types";
import { getUserParameters } from "../../../utils/helpers";
// import { addCustomAttribute } from "newrelic";

const popularSuggestion = async (req: FastifyRequest<{ Querystring: AutoSuggestRequest }>, reply: FastifyReply): Promise<void> => {
    if (req?.query?.q === "") {
        const size = req?.query?.size || 9
        try {
            const userParameters = getUserParameters(req)
            const force_index = req?.query?.force_index
            const constructorIO = constructorInstance(force_index);
            const response = await constructorIO.recommendations.getRecommendations('popular_search_suggestions', {
                numResults: size,
                section: 'Search Suggestions'
            },
            userParameters
            );
            if (process.env.ENABLE_CONSOLE_LOG === 'true') {
                console.log(`-- payload: {numResults : ${size} section : Search Suggestions } -- user parameters : ${JSON.stringify(userParameters)}`);
            }
            const formattedResponse = autoSuggestDataMapper(response.response.results as Section);
            return reply.code(200).send({ suggestion: formattedResponse });
        } catch (error) {
            console.log(JSON.stringify(error))
            reply.code(500).send({ error: 'Internal Server Error' });
        }

        return;
    }

}

export default popularSuggestion;