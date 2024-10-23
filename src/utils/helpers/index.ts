import { FastifyRequest } from "fastify";

export function capitalizeFirstLetter(input: string) {
    return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
}

export function getUserParameters(
    req: FastifyRequest<{
        Querystring: { userId?: string },
    }>
) { 
    const {ConstructorioID_client_id, ConstructorioID_session_id, userId: xctrUserId, userIp, userAgent} = getXCtrValues(req)

    const userId = req.cookies['userId'] || xctrUserId || req.query.userId || ''
    const clientId = ConstructorioID_client_id;
    const sessionId = ConstructorioID_session_id;
    const userParameters = {
        ...(sessionId && { sessionId: parseInt(sessionId) }),
        ...(clientId && { clientId }),
        userId,
        userIp: userIp || req.ip,
        userAgent: userAgent || req.headers['user-agent']
    };

    return userParameters
}

export const getXCtrValues = (req) => req.headers['x-ctr-value'] ? JSON.parse(decodeURIComponent(req.headers['x-ctr-value'])) : {}
