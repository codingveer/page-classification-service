import ApiError from './ApiError';

export default class BadRequestError extends ApiError {
    /** @inheritdoc */
    constructor(message, code = 400, status = 400, ...args) {
        super(message, ...args);

        this.code = code;
        this.status = status;
        this.name = this.constructor.name;
    }
}
