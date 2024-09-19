import { FastifyRequest } from "fastify";

export function capitalizeFirstLetter(input: string) {
    return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
}

export function getUserParameters(
    req: FastifyRequest<{
        Querystring: { userId?: string },
    }>
) { 

    console.log('====================================');
    console.log(req.headers);
    console.log('====================================');
    const {ConstructorioID_client_id, ConstructorioID_session_id} = getXCtrValues(req)
    const clientId = ConstructorioID_client_id;
    const sessionId = ConstructorioID_session_id;
    const userParameters = {
        ...(sessionId && { sessionId: parseInt(sessionId) }),
        ...(clientId && { clientId }),
        userId: req.query.userId || '',
        userIp: req.ip,
        userAgent: req.headers['user-agent']
    };

    return userParameters
}

export const getXCtrValues = (req) => req.headers['x-ctr-value'] ? JSON.parse(req.headers['x-ctr-value'] as string) : {}

export const getValueFromEncodedOptimizelyDecisions = (encodedDecisions:string = '', requiredDeision:string = '') : string | null => {

    const decisionsStr = decodeURIComponent(encodedDecisions);
    const decisions = decisionsStr.split(',');
  
    for (const decision of decisions) {
        const [decisionKey, decisionValue] = decision.split(':');
        if (decisionKey === requiredDeision) {
            return decisionValue;
        }
    }

    return null;
}