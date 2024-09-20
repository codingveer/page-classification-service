import { autoSuggestDataMapper } from "../autoSuggest.helpers";
import { type FastifyReply, type FastifyRequest } from 'fastify'
import { AutoSuggestRequest } from "../autoSuggest.type";
import { constructorInstance } from "../../../utils/helpers/constructorInstance";
import { Section } from "@constructor-io/constructorio-node/src/types";
import { getUserParameters, getValueFromEncodedOptimizelyDecisions, getXCtrValues } from "../../../utils/helpers";
import { addCustomAttribute } from "newrelic";

const popularSuggestion = async (req: FastifyRequest<{ Querystring: AutoSuggestRequest }>, reply: FastifyReply): Promise<void> => {

    // logging meta data to new relic
    const {opt_dec} = getXCtrValues(req)
    const ctr = getValueFromEncodedOptimizelyDecisions(opt_dec, 'ctr')
    addCustomAttribute('ctr-cookie-value', ctr);
    addCustomAttribute('user_ip', req.ip);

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
            const formattedResponse = autoSuggestDataMapper(response.response.results as Section);
            return reply.code(200).send({ suggestion: formattedResponse });
        } catch (error) {
            reply.code(500).send({ error: 'Internal Server Error' });
        }

        return;
    }

}

export default popularSuggestion;