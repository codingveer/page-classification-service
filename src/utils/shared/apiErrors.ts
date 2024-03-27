export default class ApiError extends Error {
    code: number;
    status: number;
    /**
     * Overrides default Error constructor to
     * add our custom "code" and http "status" property.
     *
     * @param {String} message
     * @param {Integer} code
     * @param {Integer} status
     * @param {...any} args default args
     */
    constructor(message: string, code = 500, status = 500, ...args) {
        super(message, ...args);

        this.code = code;
        this.status = status;
        this.name = this.constructor.name;
    }


    getStatus() {
        return this.status;
    }


    getCode() {
        return this.code;
    }
}
