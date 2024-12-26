import { FastifyReply, FastifyRequest } from "fastify";
import { SearchRequest } from "../search/search.type";
import NavigationController from "./compositeNavigationCategory.service";
import { getCache, setCache } from "../../utils/helpers/redis/redis.service";
import { v4 as uuidv4 } from "uuid"

const navigationController = async(req: FastifyRequest<{Querystring: SearchRequest}>, reply: FastifyReply) => {
    try {
        const uniqueId = uuidv4()
        console.time(`V3_NAV_${uniqueId}`)
        if (process.env.REDIS_NAV_CATEGORY_CACHE_FLAG === 'true') {
            const cachedResult = await getCache(req.url);
            if (cachedResult) {
                console.log(`CACHE_HIT_${uniqueId}`)
                console.timeEnd(`V3_NAV_${uniqueId}`)
                return reply.code(200).send({ ...cachedResult, isCachedResponse: true });
            }
        }

        const controller = new NavigationController()

        const compositeController = await controller.navCategories(req, reply)
        if (process.env.REDIS_NAV_CATEGORY_CACHE_FLAG === 'true') {
            setCache(req.url, JSON.stringify(compositeController)).catch((err) => {
                console.error('Failed to set v3 nav category cache:', err.message);
            });
        }
        console.log(`CALLED_CIO_${uniqueId}`)
        console.timeEnd(`V3_NAV_${uniqueId}`)
        return reply.code(200).send(compositeController);
    } catch(error) {
        return reply.code(500).send(error)
    }

}


export default navigationController;