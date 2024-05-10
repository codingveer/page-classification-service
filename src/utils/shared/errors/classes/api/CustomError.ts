import { INTERNAL_SERVER_ERROR, REQUEST_TIMEOUT } from 'http-status-codes';
import { isNumber } from 'lodash';

export class CustomError extends Error {
    code: number;
    body: object;
    internal: string;
    status: number;

    /**
   * Creates an instance of CustomError.
   *
   * @param {number} code
   * @param {...any[]} args
   */
    constructor(code, message, body, internal) {
        super(message);
        this.code = code;
        if (code === 'ECONNABORTED') {
            this.code = REQUEST_TIMEOUT;
        }

        if (!isNumber(this.code)) {
            this.code = INTERNAL_SERVER_ERROR;
        }

        this.name = this.constructor.name;
        this.message = message || 'Unknown error';
        this.body = body || null;
        this.internal = internal || null;

        // Error.captureStackTrace(this);
    }

    /**
   * The message that will be displayed when error is used as string.
   *
   * @returns {string}
   */
    toString() {
        return `${this.code} - ${this.constructor.name}:${this.message}`;
    }

    /**
   * Getter for http status code.
   *
   * @returns {Integer}
   */
    getStatus() {
        return this.status;
    }

    /**
   * Getter for error custom code.
   *
   * @returns {Integer}
   */
    getCode() {
        return this.code;
    }
}
