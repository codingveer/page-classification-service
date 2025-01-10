import queryString from "qs";
import _ from "lodash";
import Promise from "bluebird";
import Breadcrumbs from "../../utils/shared/configs/services/breadcrumbs";
import constant from "../../utils/shared/configs/services/constant";
import Category from "../../utils/shared/Category";
import Widgets from "../../utils/shared/StrapiWidget";
import operationKeys from "../../utils/shared/configs/services/operation-keys";
import { compositeErrorHandler } from "../../utils/shared/errors/handlers";
import {
    decode,
    encode,
    seoEncode,
    convertToUNBXDFormat,
} from "../../utils/shared/core/helpers";
import BaseController from "../../utils/shared/BaseController";
import Seo from "../../utils/shared/configs/services/Seo";
import Blog from "../../utils/shared/Blog";
import Breadcrumb from "../../utils/shared/Breadcrumb";
import Meta from "../../utils/shared/Meta";
import Vehicle from "../../utils/shared/configs/services/Vehicle";
import Products from "../../utils/shared/Products";
import Videos from "../../utils/shared/Videos";
import CustomerReview from "../../utils/shared/CustomerReview";
import MetasConfig from "../../utils/shared/configs/services/metas";
import WidgetsConfig from "../../utils/shared/configs/services/widgets";
import CustomerQuestions from "../../utils/shared/CustomerQuestions";
import Blogs from "../../utils/shared/Blog";

interface ParsedURI {
    year?: number;
    make?: string;
    model?: string;
    submodel?: string;
    engine?: string;
    status?: boolean;
    message?: string;
}

export default class VehiclesController extends BaseController {
    /**
   * Create controller instance.
   */
    vehicles: Vehicle;
    widgets: Widgets;
    breadCrumb: Breadcrumb;
    seo: Seo;
    products: Products;
    metas: Meta;
    videos: Videos;
    breadcrumbConfig: object;
    metasConfig: object;
    widgetsConfig: object;
    pageType: string;
    prefix: string;
    customerReview: CustomerReview;
    questions: CustomerQuestions;
    category: Category;
    blogs: Blogs;
    isYmm: boolean;

    constructor() {
        super();
        this.vehicles = new Vehicle();
        this.seo = new Seo();
        this.category = new Category();
        this.breadCrumb = new Breadcrumb();
        this.metas = new Meta();
        this.widgets = new Widgets();
        this.videos = new Videos();
        this.blogs = new Blog();
        this.customerReview = new CustomerReview();
        this.isYmm = false;

        this.products = new Products();
        this.questions = new CustomerQuestions();
    }

    validateVehicleSelector(data) {
        const { year, model, make, submodel } = data.query;
        switch (data.operationKeys) {
            case operationKeys.GET_ENGINE:
                if (typeof year === "undefined") {
                    return {
                        status: false,
                        message: "Year parameter is missing",
                    };
                }
                if (typeof make === "undefined") {
                    return {
                        status: false,
                        message: "Make parameter is missing",
                    };
                }
                if (typeof model === "undefined") {
                    return {
                        status: false,
                        message: "Model parameter is missing",
                    };
                }
                if (typeof submodel === "undefined") {
                    return {
                        status: false,
                        message: "Sub Model parameter is missing",
                    };
                }
                break;
            case operationKeys.GET_SUB_MODEL:
                if (typeof year === "undefined") {
                    return {
                        status: false,
                        message: "Year parameter is missing",
                    };
                }
                if (typeof make === "undefined") {
                    return {
                        status: false,
                        message: "Make parameter is missing",
                    };
                }
                if (typeof model === "undefined") {
                    return {
                        status: false,
                        message: "Model parameter is missing",
                    };
                }
                break;
            case operationKeys.GET_MODEL:
                if (typeof make === "undefined") {
                    return {
                        status: false,
                        message: "Make parameter is missing",
                    };
                }
                break;
            default:
                break;
        }

        return {
            status: true,
        };
    }

    /**
   * Vehicle Selector get proper Operation Keys
   * @param data
   * @returns {string}
   */
    getVehicleSelectorOperationKey(data) {
        const { type } = data.params;
        const { model, make } = data.query;

        // Determine Query need
        switch (type) {
            case "engine":
                return operationKeys.GET_ENGINE;
            case "submodel":
                return operationKeys.GET_SUB_MODEL;
            case "model":
                // Check if MMY
                if (typeof make !== "undefined") {
                    return operationKeys.GET_MODEL_MMY;
                }

                return operationKeys.GET_MODEL;
            case "make":
                return operationKeys.GET_MAKE;
            case "year":
                // Check if MMY
                if (typeof make !== "undefined" && typeof model !== "undefined") {
                    return operationKeys.GET_YEARS_MMY;
                }

                return operationKeys.GET_YEARS;
            default:
                return false;
        }
    }

    /**
   * Get Vehicle ID
   *
   * @param request
   * @param response
   * @returns {Object}
   */
    async getVehicleIdByYMM(request, reply) {
        try {
            const { year, model, make, engine, submodel, uri } = request.query;

            // Check if URI query exists
            let data = this._parseURI(uri);
            let errorYmm = "";

            if (data && "status" in data) {
                return reply.status(400).send({ error: data.message });
            }

            if (!data) {
                data = { year, model, make, engine, submodel };
            }

            if (typeof uri === "undefined") {
                if (!year || !make || !model) {
                    errorYmm += !year ? "Year " : "";
                    errorYmm += !make ? "Make " : "";
                    errorYmm += !model ? "Model " : "";
                    errorYmm += "(YMM) parameter is required.";

                    return reply.status(400).send({ error: errorYmm });
                }
            }

            const result = await this.getVehicleInfoById(request, data);
            return reply.send({ data: result });
        } catch (error) {
            const domain = this.getDomain(request);
            const returnErrorData = await this.generateErrorPage(
                domain,
                request.query
            );
            return reply.send(returnErrorData);
        }
    }

    /**
   * Generate 404 error page for Vehicle Landing Page.
   * @param domain
   * @param query
   */
    async generateErrorPage(domain: string, query) {
        const breadcrumb = this.breadCrumb.setDomain(domain);
        const vehicles = this.vehicles.setDomain(domain);
        const yearsNode = await vehicles.elsYears().catch(compositeErrorHandler);
        const metas = this.metas.setDomain(domain);
        const data = this._parseURI(query.uri) || {};
        const widgets = this.widgets.setDomain(domain);
        const breadcrumbs = await breadcrumb
            .getByPage(Breadcrumbs.PAGE_NOT_FOUND)
            .catch(compositeErrorHandler);

        const vehicle = {
            year: data.year || "",
            make: data.make || "",
            model: data.model || "",
            submodel: data.submodel || "",
            engine: data.engine || "",
        };

        return {
            meta: await metas
                .getByPage(MetasConfig.PAGE_NOT_FOUND)
                .catch(compositeErrorHandler),
            breadcrumbs,
            widgets: await widgets.getByPage(WidgetsConfig.PAGE_NOT_FOUND),
            vehicle,
            years: yearsNode,
            pageType: "page_notfound",
        };
    }

    /**
   * Get Vehicle Information
   * @param vehicleId
   * @param ymmse
   * @param domain
   * @returns {Promise<void|*>}
   */
    async getVehicleInfoById(request, vehicleData) {
        const { year, make, model } = vehicleData;

        let { submodel, engine } = vehicleData;

        if (typeof engine === "undefined") {
            engine = "";
        }

        if (typeof submodel === "undefined") {
            submodel = "";
        }

        this.isYmm = submodel === "" && engine === "";

        // Vehicle Node
        const vehicleNode = {
            year,
            make,
            model: decode(model),
            submodel: decode(submodel),
            engine: decode(engine),
        };

        // Append changes for YMM page
        if (this.isYmm) {
            const result = await Promise.all(
                this._aggregatedYmmInfo(request, vehicleNode)
            ).then(
                ([
                    metas,
                    seo,
                    breadcrumb,
                    categoryPart,
                    videos,
                    blogs,
                    products,
                    shopByParts,
                    submodels,
                    vehicleSpecifications,
                    questions,
                ]) => {
                    const categoryPartDetails = [
                        {
                            "text": "Exterior Accessories",
                            "link": "/exterior-accessories",
                            "categories": categoryPart?.categories
                        }
                    ]
                    return Promise.resolve({
                        articles: seo.articles,
                        summary: seo.summary,
                        meta: metas,
                        vehicle: vehicleNode,
                        categoryPart: categoryPartDetails,
                        videos,
                        blogs,
                        breadcrumb,
                        pageType: constant.PAGETYPE.vlp,
                        products,
                        shopByParts,
                        submodels,
                        headings: {
                            summary: `${year} ${vehicleNode.make} ${vehicleNode.model} Parts & Accessories`,
                            articles: "Customer Guides",
                            shopByParts: "Featured Parts",
                        },
                        vehicleSpecifications,
                        questions,
                        categoryUserParameters: categoryPart.userParameters
                    });
                }
            );

            const [reviews, ymmData] = await Promise.all([
                this.customerReview
                    .getReviews(
                        result.products,
                        "year_make_model",
                        `/vehicle/${year}/${make}/${model}`,
                        1,
                        false
                    )
                    .catch(compositeErrorHandler),
                this.appendYmmData(request, result, vehicleNode),
            ]);

            if (
                result &&
                result.categoryPart &&
                result.categoryPart.error &&
                result.categoryPart.error.code &&
                result.categoryPart.error.code === 400
            ) {
                throw new Error("Invalid YMM");
            }

            const vehicle = this._get(request.query, "vehicle", []);
            return _.set(
                ymmData,
                "reviews",
                this.customerReview.postFormatter(reviews, vehicle)
            );
        }

        const ymmseResult = await Promise.all(
            this._aggregatedVehicleInfo(request, vehicleNode, vehicleData)
        ).then(([metas, breadcrumb, categoryPart, videos, blogs]) => {
            const categoryPartDetails = [
                {
                    "text": "Exterior Accessories",
                    "link": "/exterior-accessories",
                    "categories": categoryPart?.categories
                }
            ]
            return Promise.resolve({
                meta: metas,
                vehicle: vehicleNode,
                categoryPart: categoryPartDetails,
                videos,
                blogs,
                breadcrumb,
                pageType: constant.PAGETYPE.vlp,
                categoryUserParameters: categoryPart.userParameters
            })
        }
        );

        if (
            ymmseResult &&
            ymmseResult.categoryPart &&
            ymmseResult.categoryPart.error &&
            ymmseResult.categoryPart.error.code &&
            ymmseResult.categoryPart.error.code === 400
        ) {
            throw new Error("Invalid YMM");
        }

        return ymmseResult;
    }

    /**
   * @param domain
   * @param ymmVehicle
   * @returns [Array]
   */
    async appendYmmData(request, result, ymmVehicle) {
        const { year, make } = ymmVehicle;
        // Get Prunedmakes from strapi widget
        const prunedMakes = this.getPrunedMakes(result.widgets);
        const submodels = _.isArray(result.submodels)
            ? result.submodels.join(", ")
            : "";
        // Transform meta description
        let metaDesc = "";

        _.forEach(result.meta.tags, (meta, index) => {
            if (meta.properties[0].value === "description") {
                metaDesc = meta.properties[1].value;
                metaDesc = _.replace(metaDesc, "{submodels}", submodels);

                // result.meta.tags[index].properties[1].value = metaDesc;
                _.set(result, `meta.tags[${index}].properties[1].value`, metaDesc);
            }
        });

        // Set meta robots and canonical
        const productCount = _.get(result, "products.resultCount", 0);
        if (year < 1990 || prunedMakes.includes(make) || productCount < 3) {
            result.meta.tags.push(this.metas.noIndexNoFollow());
        } else {
            const uri = _.get(request, "query.uri", "");
            _.set(result, "canonicalUri", `/vehicle${this._transformUri(uri)}`);
        }

        _.set(result, "pageType", "year_make_model");
        _.unset(result, "submodels");

        return result;
    }

    /**
   * @param widgets
   * @returns [Array]
   */
    getPrunedMakes(widgets) {
        let prunedMakes = [];
        _.forEach(widgets, (widget) => {
            if (widget.name === "PrunedMakes") {
                prunedMakes = _.get(widget, "apiDetails.prunedMakes", []);
            }
        });

        return prunedMakes;
    }

    /**
   *
   * @param uri
   * @returns {String}
   */
    _transformUri(uri = "") {
        const uriArr = _.split(uri, "/");
        const urlSegments = [];

        _.each(uriArr, (item, index) => {
            const segment =
                index === 3 && item.length < 4 ? _.upperCase(item) : _.upperFirst(item);
            urlSegments.push(segment);
        });

        return _.join(urlSegments, "/");
    }

    _breadcrumb(domain, vehicle) {
        const breadcrumb = this.breadCrumb.setDomain(domain);
        const { year, make, model, submodel, engine } = vehicle;

        if (this.isYmm) {
            return breadcrumb.getByPage(Breadcrumbs.YEAR_MAKE_MODEL, {
                year,
                make,
                model,
            });
        }

        const vhclStr = `${year} ${decode(make)} ${decode(model)} ${decode(
            submodel
        )} ${decode(engine)}`;

        return breadcrumb.getByPage(Breadcrumbs.VLP, { vehicle: vhclStr });
    }

    _categoryPart(domain, vehicle) {
        const categories = this.category.setDomain(domain);
        const categoryPartParam = queryString.stringify(
            {
                vehicle: {
                    year: encode(vehicle.year),
                    make: encode(vehicle.make),
                    model: encode(vehicle.model),
                },
            },
            { encodeValuesOnly: true }
        );

        return categories.getElsCategory(categoryPartParam);
    }

    _blogs(request, vehicle) {
        const getBlogs = _.get(request, "query.blog", "1") === "1";
        const { make, model } = vehicle;

        if (!getBlogs) {
            return Promise.resolve(undefined);
        }

        return this.blogs.getPostViaTags({ make, model }, "year_make_model", 6);
    }

    /**
   * Vehicle Specifications Widget
   *
   * @param request
   * @param vehicle
   * @return {Object}
   * @private
   */
    _vehicleSpecs(request, vehicle) {
        const getBlogs = _.get(request, "query.blog", "1") === "1";
        const vehicleSpecificationsHeader = constant.VEHICLE_SPECS_HEADER;

        return getBlogs
            ? this.vehicles.getVehicleSpecifications(
                vehicle,
                vehicleSpecificationsHeader
            )
            : null;
    }

    _products(request, vehicle): Promise<object | object[]> {
        const domain = this.getDomain(request);
        const products = this.products.setDomain(domain);
        const paramQuery = _.clone(request.query);
        const { make, model, year } = vehicle;
        delete paramQuery.vehicle;
        paramQuery.filters = _.merge({ universal: false }, paramQuery.filters);
        const unbxdParams = convertToUNBXDFormat({ make, model }, paramQuery);
        unbxdParams.seo = true;
        unbxdParams.vehicle = {
            make,
            model,
            year,
        };
        unbxdParams.itemperpage = 1;
        const vehiclePageFilters = { year, model };

        return products.CIOBrowseSearch({
            query: request.query,
            filterValue: make,
            unbxdParams,
            request,
            filterName: "make",
            vehiclePageFilters,
        });
    }

    /**
   * Vehicle Landing Page return values
   *
   * @param request
   * @param vehicle
   * @param vehicleData
   * @return {Object}
   * @private
   */
    _aggregatedVehicleInfo(request, vehicleNode, vehicleData) {
        const domain = this.getDomain(request);
        const metas = this.metas.setDomain(domain);
        request.query.topLevel = "Exterior Accessories";

        return [
            metas
                .getByPage(MetasConfig.VEHICLE_LANDING_PAGE, vehicleNode)
                .catch(compositeErrorHandler),
            this._breadcrumb(domain, vehicleData).catch(compositeErrorHandler),
            this.category.setDomain(domain).getCIOCategories(request, vehicleNode).catch(compositeErrorHandler),
            this.videos.getCommon().catch(compositeErrorHandler),
            this._blogs(request, vehicleData).catch(compositeErrorHandler),
        ];
    }

    /**
   * Vehicle Landing Page return values
   *
   * @param domain
   * @param vehicleNode
   * @return {Object}
   * @private
   */
    _aggregatedYmmInfo(request, vehicleNode) {
        const blog = _.get(request, "query.blog", "1") === "1";
        const domain = this.getDomain(request);
        const metas = this.metas.setDomain(domain);
        const seo = this.seo.setDomain(domain);
        const vehicles = this.vehicles.setDomain(domain);
        const questions = this.questions.setDomain(domain);

        const { make, model, year } = vehicleNode;
        const subModelsParams = {
            op: operationKeys.GET_SUB_MODEL,
            pipeDelimited: 1,
            vehicle: {},
        };
        subModelsParams.vehicle = { make, model, year };

        const path = {
            pageType: "year_make_model",
            uri: `${seoEncode(make)}/${seoEncode(model)}/${seoEncode(year)}`,
        };

        const productLists = this._products(request, vehicleNode).catch(
            compositeErrorHandler
        );

        const unbxdParams = convertToUNBXDFormat(
            { year, make, model },
            request.query
        );
        unbxdParams.filters = { universal: false };
        unbxdParams.seo = true;
        unbxdParams.vehicle = { year, make, model };

        const customerQuestions = blog
            ? productLists.then((productList) => {
                const { productIds } = productList;
                if (
                    !productList ||
                    (Array.isArray(productIds) && productIds.length < 1)
                ) {
                    return null;
                }

                return questions.getAggregatedQuestions(productList, path.pageType);
            })
            : undefined;

        request.query.topLevel = "Exterior Accessories";

        return [
            metas
                .getByPage(MetasConfig.YEAR_MAKE_MODEL, vehicleNode)
                .catch(compositeErrorHandler),
            seo.getStaticDocumentContent(path).catch(compositeErrorHandler),
            this._breadcrumb(domain, vehicleNode).catch(compositeErrorHandler),
            this.category.setDomain(domain).getCIOCategories(request, vehicleNode).catch(compositeErrorHandler),
            this.videos.getCommon().catch(compositeErrorHandler),
            this._blogs(request, vehicleNode).catch(compositeErrorHandler),
            productLists,
            vehicles.getElasticShopByPageType({ year, make, model }).catch(compositeErrorHandler),
            vehicles
                .getElasticSubmodels(subModelsParams)
                .catch(compositeErrorHandler),
            this._vehicleSpecs(request, vehicleNode),
            customerQuestions,
        ];
    }

    _getVehicleSelectorQuery(selected) {
        const { year, make, model, submodel, engine } = selected.query;
        const data = queryString.stringify(
            {
                op: operationKeys.GET_SUB_MODEL,
                data: JSON.stringify({
                    source: "productlookupdb",
                    site: "carparts.com",
                    year,
                    make,
                    model,
                    submodel,
                    engine,
                }),
                format: "json",
            },
            { encode: true }
        );

        return data;
    }

    /**
   * Parsed the URI provided over query.
   * @param uri
   * @returns {boolean}
   * @private
   */
    _parseURI(uri) {
        if (typeof uri === "undefined") {
            return false;
        }

        const splitURI = uri.split("/");
        const patternConfig = constant.VLP_PATTERN_QUERY.split("/");
        let URICounter = 1;
        const parseData: ParsedURI = {};
        const year = parseInt(splitURI[1], 10);
        if (Number.isNaN(year)) {
            return {
                status: false,
                message: "Year parameter is required",
            };
        }
        _.forEach(patternConfig, (data) => {
            parseData[data] = splitURI[URICounter];
            URICounter += 1;
        });

        return parseData;
    }
}
