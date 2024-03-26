class InvalidParameterError extends Error {
    statusCode: number;

    constructor(statusCode: number, message: string) {
        super(message);
        this.statusCode = statusCode;
        // Set the prototype explicitly.
        Object.setPrototypeOf(this, InvalidParameterError.prototype);
    }
}

export default InvalidParameterError;