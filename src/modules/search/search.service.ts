import { FastifyRequest } from "fastify";
// import axiosInstance from "../../utils/helpers/axiosInstance";
import { Ifilters, IQuerystring } from "./search.type";
// import { searchDataMapper } from "./search.helpers";
import constructorIO from "../../utils/helpers/constructorInstance";

const searchHandler = async(req: FastifyRequest<{Querystring: IQuerystring}>) => {
    const filters = req.query.wos == 'true' ? { filters: { wholesale: 1 } } : {}
    const response = await constructorIO.search.getSearchResults(req.query.q,filters
    )
    return response;
    // const searchSuggestions = response.sections["Search Suggestions"]
    // const formattedResponse = searchDataMapper(searchSuggestions)
    // return formattedResponse
}

export default searchHandler