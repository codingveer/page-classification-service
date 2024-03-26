import { values } from 'lodash';
import status from 'http-status-codes';
import { isFalsy } from '../../core/helpers';
import { DOMAINS } from '../../configs/services/domains';
import {
    type DoneFuncWithErrOrRes,
    type FastifyReply,
    type FastifyRequest
} from 'fastify'

const isValid = (domain: string) => {
    const domains = values(DOMAINS);
    return domains.indexOf(domain) !== -1;
}

/**
 * 
 * @param req 
 * @param reply 
 * @param done 
 */
const domainValidator = (
    req: FastifyRequest<{ Body: { domain?: string }, Querystring: { domain?: string } }>,
    reply: FastifyReply,
    done: DoneFuncWithErrOrRes
): void=> {
    const { query, body } = req;
    
    if (isFalsy(body?.domain) && isFalsy(query?.domain)) {
        reply.code(status.BAD_REQUEST).send('Domain parameter is missing.');
        return;
    }

    if (!isValid(body?.domain) && !isValid(query?.domain)) {
        reply.code(status.BAD_REQUEST).send('Domain parameter is invalid.');
        return;
    }

    done();
}

export default domainValidator;