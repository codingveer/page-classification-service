type HttpStatusCode = {
    code: string;
    defaultMessage: string;
    overwriteMessage: (msg?: string) => string;
};

function isEmpty(val?: string): boolean {
    return val === undefined || val === null || (typeof val === "string" && val.trim().length === 0);
}

const httpStatusCodes: { [key: string]: HttpStatusCode } = {
    internalServerError: {
        code: "500",
        defaultMessage: "Server Error",
        overwriteMessage(msg?: string) {
            if (!isEmpty(msg)) return msg as string;
            return this.defaultMessage;
        },
    },
    badRequestError: {
        code: "400",
        defaultMessage: "Bad Request",
        overwriteMessage(msg?: string) {
            if (!isEmpty(msg)) return msg as string;
            return this.defaultMessage;
        },
    },
};

const generateHighlightsCacheKey = (key) => `ai-highlights-${key}`;

export { 
    httpStatusCodes,
    generateHighlightsCacheKey
};