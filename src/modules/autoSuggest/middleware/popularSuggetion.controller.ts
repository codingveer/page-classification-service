import axiosInstance from "../../../utils/helpers/axiosInstance";
import { autoSuggestDataMapper } from "../autoSuggest.helpers";
import { type FastifyReply, type FastifyRequest } from 'fastify'
import { AutoSuggestRequest } from "../autoSuggest.type";

const popularSuggestion = async (req: FastifyRequest<{Querystring: AutoSuggestRequest}>, reply: FastifyReply): Promise<void> => {
    if(req?.query?.q === "") {
        const size = req?.query?.size || 9
        try {
            const response = await axiosInstance.get(`/recommendations/v1/pods/popular_search_suggestions?section=Search Suggestions&num_results=${+size}`);
            const formattedResponse = autoSuggestDataMapper(response.data.response.results);
            reply.code(200).send({suggestion: formattedResponse});
        } catch (error) {
            reply.code(500).send({ error: 'Internal Server Error' });
        }
        return;
    }

}

export default popularSuggestion;
