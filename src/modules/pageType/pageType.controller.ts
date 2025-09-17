import { FastifyReply, FastifyRequest } from "fastify";
import pageTypeHandler from "./pageType.service";
import { QueryType } from "./pageType.type";
import Logger from "../../utils/shared/core/Logger";

const PageTypeController = async (req: FastifyRequest<{ Querystring: QueryType }>, reply: FastifyReply) => {
    const shouldLog = process.env.isBot !== "true";
    try {
        // Check if response was already sent by cache middleware
        if (reply.locals.cacheResponseSent) {
            // Response already sent by cache middleware, skipping handler
            return; // Response already sent, don't send again
        }
        
        const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
        
        if (isDebugMode) {
            if (shouldLog) Logger.info(`[PageTypeController] Processing request: ${req.query.request_url}`);
        }
        const response = await pageTypeHandler(req.query)
        
        // Double-check if response was sent during handler execution
        if (reply.locals.cacheResponseSent) {
            if (isDebugMode) {
                // Response sent during handler execution, skipping send
            }
            return;
        }
        
        response["isPASresponse"] = true;
        if (isDebugMode) {
            if (shouldLog) Logger.info(`[PageTypeController] Sending response for: ${req.query.request_url}`);
        }
        
        // Mark that we are sending the response to prevent double sends
        reply.locals.cacheResponseSent = true;
        return reply.code(200).send(response);
    } catch (error) {
        // Check if response was already sent by cache middleware
        if (reply.locals.cacheResponseSent) {
            // Error but response already sent by cache middleware
            return; // Response already sent, don't send again
        }
        Logger.error(`[PageTypeController] Sending error response for: ${req.query.request_url}`);
        reply.locals.cacheResponseSent = true;
        return reply.code(500).send(error);
    }

}

export default PageTypeController;