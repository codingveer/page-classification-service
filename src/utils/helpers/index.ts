import { FastifyRequest } from "fastify";

export function capitalizeFirstLetter(input: string) {
    return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
}

export function getUserParameters(
    req: FastifyRequest<{
        Querystring: { userId?: string },
    }>
) {
    const { ConstructorioID_client_id, ConstructorioID_session_id } = req.cookies;
    let clientId = ConstructorioID_client_id;
    let sessionId = ConstructorioID_session_id;

    if (!clientId || !sessionId) {
        const cookiesHeader = req.headers.cookies;
        if (cookiesHeader) {
            const cookies = getCookiesFromString(cookiesHeader as string);
            clientId = cookies.ConstructorioID_client_id;
            sessionId = cookies.ConstructorioID_session_id;
        }
    }

    const userParameters = {
        ...(sessionId && { sessionId: parseInt(sessionId) }),
        ...(clientId && { clientId }),
        userId: req.query.userId || '',
        userIp: req.ip,
        userAgent: req.headers['user-agent']
    }

    return userParameters
}

const getCookiesFromString = (cookieString : string) : { [key: string]: string } => {
    const cookies: {[key : string]: string} = {}
    cookieString.split('; ').forEach(cookiePair => {
        const [key, value] = cookiePair.split('=')
        if (key && value) cookies[key.trim()] = value.trim()
    })

    return cookies
}