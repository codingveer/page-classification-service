import { FastifyRequest } from "fastify";
// import axiosInstance from "../../utils/helpers/axiosInstance";
import { IQuerystring } from "./search.type";
// import { searchDataMapper } from "./search.helpers";
import constructorIO from "../../utils/helpers/constructorInstance";

const searchHandler = async(req: FastifyRequest<{Querystring: IQuerystring}>) => {
    const response = await constructorIO.search.getSearchResults(req.query.q)
    return response;
    // const searchSuggestions = response.sections["Search Suggestions"]
    // const formattedResponse = searchDataMapper(searchSuggestions)
    // return formattedResponse
}

export default searchHandler