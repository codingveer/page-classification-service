import { FastifyRequest } from "fastify";

export function capitalizeFirstLetter(input: string) {
    return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
}

export function getUserParameters(
    req: FastifyRequest<{
        Querystring: { userId?: string },
    }>
) {
    const {
        ConstructorioID_client_id = '',
        ConstructorioID_session_id = 0
    } = req.cookies;

    const userParameters = {
        ...(ConstructorioID_session_id && { sessionId: parseInt(ConstructorioID_session_id) }),
        ...(ConstructorioID_client_id && { clientId: ConstructorioID_client_id }),
        userId: req.query.userId || '',
        userIp: req.ip,
        userAgent: req.headers['user-agent']
    }

    return userParameters
}