import { FastifyRequest } from "fastify";

export function capitalizeFirstLetter(input: string) {
    return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
}

export function getUserParameters(
    req: FastifyRequest<{
        Querystring: { userId?: string },
    }>
) {

    const cookies = (req.cookies && Object.keys(req.cookies).length > 0)
        ? req.cookies 
        : getCookiesFromString(req.headers.cookies as string || "");    
    
    const clientId = cookies.ConstructorioID_client_id;
    const sessionId = cookies.ConstructorioID_session_id;
    const userParameters = {
        ...(sessionId && { sessionId: parseInt(sessionId) }),
        ...(clientId && { clientId }),
        userId: req.query.userId || '',
        userIp: req.ip,
        userAgent: req.headers['user-agent']
    };

    return userParameters
}

const getCookiesFromString = (cookieString: string): { [key: string]: string } => {
    const cookies: { [key: string]: string } = {};
    cookieString.split('; ').forEach(cookiePair => {
        const [key, value] = cookiePair.split('=');
        if (key && typeof value !== 'undefined') {
            cookies[key.trim()] = value.trim();
        }
    });
    return cookies;
};