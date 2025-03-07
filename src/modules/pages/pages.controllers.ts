import Page from "../../utils/shared/Page";
import BrandController from "./BrandController.controller";
import BrandPartController from "./BrandPartController.controller";
import CategoryController from "./CategoryController.controller";
import MakeModelController from "./MakeModelController.controller";
import MakeController from "./MakeController.controller";
import MakeModelPartController from "./MakeModelPartController.controller";
import MakePartController from "./MakePartController.controller";
import YearMakeModelPartController from "./YearMakeModelPartController";
import PageNotFound from "./PagenotfoundController.controller";
import PageRedirect from "./PageredirectController.controller";
import PartController from "./PartController";
import NonStandardController from "./NonStandardController.controller";
import PdpControllerV2 from "./PdpController";
import Config from "../../utils/shared/configs/pages";
import pdpPageTypes from "../../utils/shared/configs/pdp";
import BaseController from "../../utils/shared/BaseController";
import PagesRequest from "./pages.type";
import { FastifyReply, FastifyRequest } from "fastify";
import { getCache, setCache } from "../../utils/helpers/redis/redis.service";
import { getDecodedSelectedVehicle, updateReqUrlWithVehicle } from "../../utils/shared/core/helpers";

const category = new CategoryController();
const Makescontroller = new MakeController();
const MakesModelController = new MakeModelController();
const page = new Page();
const pageNotFound = new PageNotFound();
const pageRedirect = new PageRedirect();
const BrandsController = new BrandController();
const PartsController = new PartController();
const YearMakesModelPartController = new YearMakeModelPartController();
const BrandsPartController = new BrandPartController();
const MakesModelPartController = new MakeModelPartController();
const MakesPartController = new MakePartController();
const NonStandardsController = new NonStandardController();
const PdpController = new PdpControllerV2();

/**
 * Construct a class mapping based from the request uri submitted.
 *
 * @param {Object} request
 * @param {Object} response
 *
 * @return {Array<Object>}
 */
const PagesController = async (request: FastifyRequest<{ Querystring: PagesRequest }>, reply: FastifyReply) => {
    const baseController = new BaseController();
    const domain = baseController.getDomain(request);

    const source_mfe = _get(request.query, "source_mfe", "");
    const uri = _get(request.query, "uri", "");
    const tid = _get(request.query, "TID", _get(request.query, "tid"));

    if (domain === "") {
        return reply.code(400).send({ message: "domain parameter is missing." });
    }

    if (uri === "") {
        return reply.code(400).send({ message: "Missing URI parameter" });
    }

    let pageType;
    let result;
    let pages: { status?; status_code?; attributes?; page_type?};

    if (source_mfe === 'vehicle_mfe') {
        const uriValues = uri.split('/')
        const make = uriValues?.length > 1 && uriValues[1] ? uriValues[1] : null
        const model = uriValues?.length > 2 && uriValues[2] ? uriValues[2] : null
        pageType = make && model ? 'make_model' : 'make'

        pages = {
            page_type: pageType,
            attributes: {
                ...(make ? {
                    make: {
                        make_name: make,
                        make: make?.toLowerCase(),
                    }
                } : {}),
                ...(model ? {
                    model: {
                        model_name: model,
                        model: model?.toLowerCase()
                    }
                } : {})
            }
        }
    }
    //TODO: Find a better way to handle for certain brands like K&N
    // else if (source_mfe === 'brand_mfe') {
    //     const [,brand] = uri.split('/')
    //     if(!brand)return reply.code(500).send("Error fetching page data, brand value not found");

    //     pageType = 'brand'
    //     pages = {
    //         status_code: 200,
    //         page_type: "brand",
    //         attributes: {
    //             brand: {
    //                 brand_id: "204",
    //                 brand_name: capitalizeFirstLetter(brand),
    //                 brand
    //             }
    //         },
    //     }
    // } 
    else {
        if (process.env.REDIS_NAV_CATEGORY_CACHE_FLAG === 'true') {
            // IF THE URL'S CORESPONDING RESPONSE IS ALREADY CACHED, WE ARE USING THAT CACHE
            /* RIGHT NOW WE ARE ONLY CACHING CATEGORY RESPONSES ONLY,
            STILL WE CAN HAVE THE getCache ON TOP GIVEN THAT REDIS ONLY TAKES AROUND 2MS TO RESPOND */
            const cachedResult = await getCache(request.url);
            if (cachedResult) return reply.code(200).send({ data: { ...cachedResult, isCachedResponse: true, cacheKey: request.url || '' } });
        }

        try {
            pages = await _getPageTypeData(domain, uri, tid);
        } catch (error) {
            return reply.code(500).send("Error fetching page data");
        }
        const responseCode = pages.status_code || pages.status || 404;

        switch (responseCode) {
            case 301:
            case 302:
                reply["page"] = pages;
                pages["page_type"] = "page_redirect";
                break;
            case 404:
                pages["page_type"] = "page_notfound";
                break;
            case 200:
            default:
        }
        pageType = _get(pages, "page_type", "");

    }

    try {
        let updatedReqUrlWithVehicle = ''
        switch (pageType) {
            case "category": {
                pageType = await _determineCategoryLevel(pages); /* Override Page Type for Category only */

                const navCategoryCacheResponse = await handleNavCategoryCache(request, pageType);
                updatedReqUrlWithVehicle = navCategoryCacheResponse && navCategoryCacheResponse.updatedReqUrlWithVehicle || '';

                if (navCategoryCacheResponse && navCategoryCacheResponse.cachedResult) {
                    return reply.code(200).send({ data: { ...navCategoryCacheResponse.cachedResult, isCachedResponse: true, cacheKey:updatedReqUrlWithVehicle || '' } });
                }

                result = await category.index(request, domain, pages);
                break;
            }
            case "make":
                result = await Makescontroller.index(request, domain, pages);
                break;
            case "brand":
                result = await BrandsController.index(request, domain, pages);
                break;
            case "part":
                result = await PartsController.index(request, domain, pages);
                break;
            case "make_part":
                result = await MakesPartController.index(request, domain, pages);
                break;
            case "brand_part":
                result = await BrandsPartController.index(request, domain, pages);
                break;
            case "make_model":
                result = await MakesModelController.index(request, domain, pages);
                break;
            case "make_model_part":
                result = await MakesModelPartController.index(request, domain, pages);
                break;
            case "year_make_model_part":
                result = await YearMakesModelPartController.index(
                    request,
                    domain,
                    pages
                );
                break;
            case "nonstandard":
                result = await NonStandardsController.index(request, domain, pages);
                break;
            case "sku":
            case "univ_sku":
            case "ymm_bp_sku":
            case "mm_bp_sku":
            case "mm_yb_sku":
            case "ymm_sku":
            case "ymms_sku":
            case "ymmse_sku":
            case "ymms_pla_sku":
            case "sku_pla":
            case "univ_sku_pla":
            case "ymm_bp_sku_pla":
            case "mm_bp_sku_pla":
            case "mm_yb_sku_pla":
            case "ymm_sku_pla":
            case "ymms_sku_pla":
            case "ymmse_sku_pla":
            case "ymms_pla_sku_pla":
                result = await PdpController.index(request, pages);

                if (typeof result.error != "undefined") {
                    result = await pageNotFound.index(request);
                }

                return reply.code(200).send({ data: result });
            case "page_notfound":
                return reply.code(200).send(await pageNotFound.index(request));
            case "page_redirect":
                return reply.code(200).send(pageRedirect.index(request, reply));
            default:
                return reply.code(500).send("Unknown page type.");
        }

        result["selectedAttributes"] = await _getSelectedAttributes(
            pages.attributes,
            request.query
        );
        result["headings.page"] = _get(result, "header", "");
        result["pageType"] = _get(Config, pageType, "");

        if (_addCanonicalUri(result, request.query, tid)) {
            result["canonicalUri"] = uri;
        }

        if (process.env.REDIS_NAV_CATEGORY_CACHE_FLAG === 'true' && ['first_level_category', 'second_level_category'].includes(pageType)) {
            const cacheKey = computeCacheKey(request, updatedReqUrlWithVehicle);

            if (cacheKey) {
                setCache(cacheKey, JSON.stringify(result)).catch((err) => {
                    console.error(`Failed to set nav category cache for URL: ${cacheKey}, Error: ${err.message}`);
                });
            }
        }
        return reply.code(200).send({ data: result });
    } catch (error) {
        return reply.code(500).send(error.message);
    }
};

const handleNavCategoryCache = async (request: FastifyRequest, pageType: string) => {

    if (process.env.REDIS_NAV_CATEGORY_CACHE_FLAG === 'true' && ['first_level_category', 'second_level_category'].includes(pageType)) {
        const decodedSelectedVehicle = getDecodedSelectedVehicle(request);

        if (decodedSelectedVehicle) {
            const updatedReqUrlWithVehicle = updateReqUrlWithVehicle(request.url, decodedSelectedVehicle);

            if (updatedReqUrlWithVehicle) {
                const cachedResult = await getCache(updatedReqUrlWithVehicle);
                return { cachedResult, updatedReqUrlWithVehicle };
            }
        }
    }

    return null;
};

/**
 * Aggregate service calls for home page.
 *
 * @param {String} domain
 * @param {String} uri
 * @param {String} tid
 *
 * @return {Promise<Object>}
 */
const _getPageTypeData = async (domain, uri, tid) => {
    return page.setDomain(domain).getData(uri, tid);
};

const _getSelectedAttributes = async (attributes, queryParams) => {
    const selectedAttributes: { make?; model?; brand?; year?; sku?} = {};
    const vehicleParams = { ...{}, ...queryParams.vehicle };

    if ("make" in attributes || "make" in vehicleParams) {
        selectedAttributes.make = _get(
            attributes,
            "make.make_name",
            _get(attributes, "make.makeName", _get(vehicleParams, "make", ""))
        );
    }

    if ("model" in attributes || "model" in vehicleParams) {
        selectedAttributes.model = _get(
            attributes,
            "model.model_name",
            _get(attributes, "model.modelName", _get(vehicleParams, "model", ""))
        );
    }

    if ("year" in attributes || "year" in vehicleParams) {
        selectedAttributes.year = _get(
            attributes,
            "year.year",
            _get(vehicleParams, "year", "")
        );
    }

    if ("brand" in attributes || "brand" in vehicleParams) {
        selectedAttributes.brand = _get(
            attributes,
            "brand.brand_name",
            _get(attributes, "brand.brandName", _get(vehicleParams, "brand", ""))
        );
    }

    if ("sku" in attributes) {
        selectedAttributes.sku = _get(attributes, "sku.sku", "");
    }

    return selectedAttributes;
};

const _addCanonicalUri = async (result, query, tid) => {
    const { canonicalUri, pageType } = result;
    const { vehicle, uri } = query;
    const isPdp = pdpPageTypes.indexOf(pageType) !== -1;

    return (
        canonicalUri === undefined &&
        (!isPdp ||
            (isPdp &&
                (vehicle !== undefined || uri.split("/").length < 5) &&
                tid === undefined))
    );
};

const _determineCategoryLevel = async (page) => {
    const { cat } = page.attributes;
    if (typeof cat !== "undefined") {
        return "second_level_category";
    }

    return "first_level_category";
};

const _get = (object, path, defaultValue?) => {
    const keys = path.split(".");
    let result = object;

    for (const key of keys) {
        if (result && typeof result === "object" && key in result) {
            result = result[key];
        } else {
            return defaultValue;
        }
    }

    return result !== undefined ? result : defaultValue;
};

function computeCacheKey(request: FastifyRequest, vehicleAwareUrl?: string): string | undefined {
    if (request.vehicleFilterAddedFromCookieForNav && vehicleAwareUrl) {
        return vehicleAwareUrl;
    }
    if (!request.vehicleFilterAddedFromCookieForNav) {
        return request.url;
    }
    return undefined;
}

export default PagesController;
