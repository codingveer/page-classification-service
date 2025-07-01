import { FastifyReply, FastifyRequest } from "fastify";
import pageTypeHandler from "./pageType.service";
import { QueryType } from "./pageType.type";

const PageTypeController = async (req: FastifyRequest<{ Querystring: QueryType }>, reply: FastifyReply) => {
    try {
        const response = await pageTypeHandler(req.query)
        response["isPASresponse"] = true;
        reply.code(200).send(response);
    } catch (error) {
        reply.code(500).send(error)
    }

}

export default PageTypeController;