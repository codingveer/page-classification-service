import { FastifyRequest } from "fastify";
import { getUserSegment } from "../../modules/search/search.helpers";
import { Vehicle } from "../../modules/search/search.type";

export function capitalizeFirstLetter(input: string) {
    return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
}

export function getUserParameters(
    req: FastifyRequest<{
        Querystring: { userId?: string, vehicle?: Vehicle },
    }>
) {
    const { ConstructorioID_client_id, ConstructorioID_session_id, userId: xctrUserId, userIp, userAgent } = getXCtrValues(req)

    // If ConstructorioID_client_id is not present, generate a new one
    const isClientIdPDSGenerated = !ConstructorioID_client_id
    const clientId = ConstructorioID_client_id || generateUUID();

    // If ConstructorioID_session_id is not present, default to 1
    const sessionId = ConstructorioID_session_id || 1;

    const userId = req.cookies['userId'] || xctrUserId || req.query.userId || '';
    const segments: string[] = getUserSegment(req.query?.vehicle)

    const userParameters = {
        ...(sessionId && { sessionId: parseInt(sessionId) }),
        ...(clientId && { clientId }),
        userId,
        userIp: userIp || req.ip,
        userAgent: userAgent || req.headers['user-agent'],
        isClientIdPDSGenerated,
        ...(segments.length ? { segments } : {})
    };

    return userParameters;
}

const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

export const getXCtrValues = (req) => req.headers['x-ctr-value'] ? JSON.parse(decodeURIComponent(req.headers['x-ctr-value'])) : {}

export const defaults = {
    maxRecords: 500,
    cpVLPURL: "/vehicle/",
    maxTotalRecords: 10000,
    defaultSizeAutosuggestApi: 9,
    aSgtSkuSize: 15,
    defaultSizeSearchApi: 15,
    defaultSizeSeoApi: 0,
    defaultSizeInitialVehicleQuery: 1,
    defaultSizeAggregations: 1000,
    defaultSizePartBrandCatAggregations: 10000,
    defaultSizeAggregationsVehicle: 300,
    defaultPageNumber: 1,
    mkmdyID: "mkmdyid",
    mkmdID: "mkmdid",
    mdID: "mdid",
    universalKeys: ["1"],
    andClause: "and",
    priceKey: "price.p4",
    priceRanges: "price",
    averageRatingKey: "averageRating",
    refinementsKey: ["refinements"],
    brandKey: "BRAND",
    skuKey: "SKU",
    oemKey: "OEM",
    locationKey: "location",
    getRefinementKey: "refinements",
    customFitKey: "Custom Fit",
    universalFitKey: "Universal",
    sortKey: "uspRank",
    aggrKey: "key",
    imageUrl: "https://cld.partsimg.com/image/upload/d_noimage.jpg/images/",
    jpgImageFileExtension: ".jpg",
};

export function getWholesaleFilter(wos?: string) {
    return wos ? { wholesale: wos === 'true' ? 1 : 0 } : {};
}