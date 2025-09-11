import Page from "../../utils/shared/Page";
import PageNotFound from "./PagenotfoundController.controller";
import PageRedirect from "./PageredirectController.controller";
import PdpControllerV2 from "./PdpController";
import Config from "../../utils/shared/configs/pages";
import pdpPageTypes from "../../utils/shared/configs/pdp";
import BaseController from "../../utils/shared/BaseController";
import PagesRequest from "./pages.type";
import { FastifyReply, FastifyRequest } from "fastify";
import decode from "../../utils/shared/decode";
import pageTypeHandler from "../pageType/pageType.service";

const page = new Page();
const pageNotFound = new PageNotFound();
const pageRedirect = new PageRedirect();
const PdpController = new PdpControllerV2();

/**
 * Construct a class mapping based from the request uri submitted.
 *
 * @param {Object} request
 * @param {Object} response
 *
 * @return {Array<Object>}
 */
const PagesController = async (request: FastifyRequest<{ 
    Querystring: FastifyRequest,
    Body?: { domain: string } 
}>, reply: FastifyReply) => {
    const baseController = new BaseController();
    const domain = baseController.getDomain(request);

    const uri = _get(request.query, "uri", "");
    const tid = _get(request.query, "TID", _get(request.query, "tid"));

    if (domain === "") {
        const errorResponse = { message: "domain parameter is missing." };
        return reply.code(400).send(errorResponse);
    }

    if (uri === "") {
        const errorResponse = { message: "Missing URI parameter" };
        return reply.code(400).send(errorResponse);
    }

    let result;
    let pages: { status?; status_code?; attributes?; page_type?};

    try {
        const query = {request_url: uri, site: domain}
        const isDebugMode = process.env.PAGETYPE_DEBUG === 'true';
        
        if (isDebugMode) {
            console.time('pageTypeHandler');
        }
        
        try {
            const pagesResponse = await pageTypeHandler(query, true);
            pages = (pagesResponse as any)?.results 
            // pages = await _getPageTypeData(domain, uri, tid);
        } finally {
            if (isDebugMode) {
                console.timeEnd('pageTypeHandler');
            }
        }
    } catch (error) {
        const errorMessage = typeof error === 'string' ? error : (error?.message || JSON.stringify(error));
        console.error("Error in PagesController fetching page data:", errorMessage);

        if (error.message?.includes('not found') || error.message?.includes('404')) {
            const errorResponse = { message: "Page not found", error: "PAGE_NOT_FOUND" };
            return reply.code(404).send(errorResponse);
        }

        const errorResponse = { message: "Error fetching page data", error: "INTERNAL_ERROR" };
        return reply.code(500).send(errorResponse);
    }
    const responseCode = +pages?.status_code || pages?.status || 404;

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
    const pageType = _get(pages, "page_type", "");

    try {
        switch (pageType) {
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
                    const response = { data: result };
                    return reply.code(404).send(response);
                }

                return reply.code(200).send({ data: result });
            case "page_notfound": {
                const pageNotFoundResponse = await pageNotFound.index(request);
                const notFoundResponse = { data: pageNotFoundResponse };
                return reply.code(404).send(notFoundResponse);
            }
            case "page_redirect": {
                const pageRedirectResponse = pageRedirect.index(request, reply);
                const redirectResponse = { data: pageRedirectResponse };
                return reply.code(301).send(redirectResponse);
            }
            default: {
                const errorResponse = { error: "Unknown page type." };
                return reply.code(500).send(errorResponse);
            }
        }
    } catch (error) {
        console.error("PagesController error:", JSON.stringify({message: error.message, request}));
        const pageNotFoundResponse = await pageNotFound.index(request);
        const errorResponse = { data: pageNotFoundResponse };
        return reply.code(400).send(errorResponse);
    }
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
    const selectedAttributes: { make?; model?; brand?; year?; sku?; submode?; engine?; } = {};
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

    return {
        ...selectedAttributes,
        submodel: decode(attributes?.submodel?.submodelName || attributes?.submodel?.submodel_name || vehicleParams?.submodel || ""),
        ...(attributes?.engine?.cylinders || vehicleParams?.cylinders ?
            { engine: `${attributes?.engine?.cylinders || vehicleParams?.cylinders} Cyl ${attributes?.engine?.liter || vehicleParams?.liter}L` } :
            {})
    }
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

export const _get = (object, path, defaultValue?) => {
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
export default PagesController;
