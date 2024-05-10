import ApiError from './ApiError';

export default class MissingInputSecretError extends ApiError {
    title: string;

    /** @inheritdoc */
    constructor(message, code = 500, status = 500, title = 'request-error', ...args) {
        super(message, ...args);

        this.title = title;
        this.code = code;
        this.status = status;
        this.name = this.constructor.name;
    }
}
