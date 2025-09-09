import { FastifyReply, FastifyRequest } from "fastify";
import pageTypeHandler from "./pageType.service";
import { QueryType } from "./pageType.type";

const PageTypeController = async (req: FastifyRequest<{ Querystring: QueryType }>, reply: FastifyReply) => {
    try {
        // Check if response was already sent by cache middleware
        if (reply.locals.cacheResponseSent) {
            console.log(`[PageTypeController] Response already sent by cache middleware, skipping handler`);
            return; // Response already sent, don't send again
        }
        
        const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
        
        if (isDebugMode) {
            console.log(`[PageTypeController] Processing request: ${req.query.request_url}`);
        }
        const response = await pageTypeHandler(req.query)
        
        // Double-check if response was sent during handler execution
        if (reply.locals.cacheResponseSent) {
            if (isDebugMode) {
                console.log(`[PageTypeController] Response sent during handler execution, skipping send`);
            }
            return;
        }
        
        response["isPASresponse"] = true;
        if (isDebugMode) {
            console.log(`[PageTypeController] Sending response for: ${req.query.request_url}`);
            console.log(`[PageTypeController] Response size: ${JSON.stringify(response).length} bytes`);
            console.log(`[PageTypeController] Response preview: ${JSON.stringify(response).substring(0, 200)}...`);
        }
        
        // Mark that we are sending the response to prevent double sends
        reply.locals.cacheResponseSent = true;
        return reply.code(200).send(response);
    } catch (error) {
        // Check if response was already sent by cache middleware
        if (reply.locals.cacheResponseSent) {
            console.log(`[PageTypeController] Error but response already sent by cache middleware`);
            return; // Response already sent, don't send again
        }
        console.log(`[PageTypeController] Sending error response for: ${req.query.request_url}`);
        reply.locals.cacheResponseSent = true;
        return reply.code(500).send(error);
    }

}

export default PageTypeController;