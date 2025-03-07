import { FastifyReply, FastifyRequest } from "fastify";
import { SearchRequest } from "../search/search.type";
import NavigationController from "./compositeNavigationCategory.service";
import { getCache, setCache } from "../../utils/helpers/redis/redis.service";

const navigationController = async(req: FastifyRequest<{Querystring: SearchRequest}>, reply: FastifyReply) => {
    try {
        if (process.env.REDIS_NAV_CATEGORY_CACHE_FLAG === 'true') {
            const cachedResult = await getCache(req.url);
            if (cachedResult) {
                return reply.code(200).send({ ...cachedResult, isCachedResponse: true, cacheKey: req.url || '' });
            }
        }

        const controller = new NavigationController()

        const compositeController = await controller.navCategories(req, reply)
        if (process.env.REDIS_NAV_CATEGORY_CACHE_FLAG === 'true') {
            setCache(req.url, JSON.stringify(compositeController)).catch((err) => {
                console.error('Failed to set v3 nav category cache:', err.message);
            });
        }
        return reply.code(200).send(compositeController);
    } catch(error) {
        return reply.code(500).send(error)
    }

}


export default navigationController;