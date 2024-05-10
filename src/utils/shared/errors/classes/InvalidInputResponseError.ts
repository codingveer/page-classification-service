import ApiError from './ApiError';

export default class InvalidInputResponseError extends ApiError {
    /** @inheritdoc */
    constructor(message, code = 500, status = 500, ...args) {
        super(message, ...args);

        this.code = code;
        this.status = status;
        this.name = this.constructor.name;
    }
}
