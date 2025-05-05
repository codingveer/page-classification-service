
export function capitalizeFirstLetter(input: string) {
    return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
}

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