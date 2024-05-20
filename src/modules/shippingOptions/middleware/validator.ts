import { DoneFuncWithErrOrRes, FastifyReply, FastifyRequest } from 'fastify';
import Validator from 'validatorjs';

export const QueryValidator = (
    req: FastifyRequest<{
        Querystring: { query: object },
        Body: { items: object[] }
    }>,
    _reply: FastifyReply,
    done: DoneFuncWithErrOrRes
) => {
    const validation = new Validator(req.query, {
        zip: ['required', 'regex:^[0-9]{5}(?:-[0-9]{4})?$)'],
        methods: 'required|in:Ground,2 Day,Overnight',
        sku: ['required'],
        brand: ['required'],
        qty: 'required|integer|min:1',
    });

    if (validation.fails()) {
        throw new Error(
            `Required parameters are missing or invalid`
        );
    }

    done()
};

export const BodyValidator = (
    req: FastifyRequest<{
        Querystring: { query: object },
        Body: { items: object[] }
    }>,
    _reply: FastifyReply,
    done: DoneFuncWithErrOrRes
) => {
    try {
        let validation = new Validator(req.body, {
            zip: ['required', 'regex:^[0-9]{5}(?:-[0-9]{4})?$)'],
            methods: 'required|in:Ground,2 Day,Overnight',
            exp: 'string',
            items: 'required|array',
        });

        if (validation.fails()) {
            throw validation;
        }

        req.body.items.forEach((item) => {
            validation = new Validator(item, {
                sku: 'string|required',
                brand: 'string|required',
                qty: 'required|integer|min:1',
            });

            if (validation.fails()) {
                throw validation;
            }
        });
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }

        throw new Error(
            `Required parameters are missing or invalid`
        );
    }
    done()
};
