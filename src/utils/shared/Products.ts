import Rtpi, { RTPI } from './Rtpi';
import ApiService from './ApiService';
import ProductsTransformer, { ProductsTransformerInterface } from './ProductsTransformer';
import searchHandler from '../../modules/search/search.service';
import { FastifyRequest } from 'fastify';
import { ItemResponse, Product } from '../../modules/search/search.type';
import { UpdatePriceObject } from '../../modules/recommendation/recommendation.type';
import queryString from 'qs';
import ApiError from './apiErrors';
import urls from './urls';
import operationKeys from './operationalKeys';
import {
    VEHICLE_PARAMS,
    FILTER_PARAMS,
    ELS_VEHICLE_PARAMS,
    FILTER_BOOLEAN,
    SORT_PARAMS,
} from './search-params';
import { cloudinaryConfig } from './pdp';
import TIMEOUTS from './timeouts';
import { killSwitch } from './killSwitch';
import YOUTUBE from './youtube';
import { seoEncode } from './seoEncode';
import { encode, decode } from '../shared/core/helpers'
import { constructorInstance } from '../helpers/constructorInstance';
import { createFitmentFilter, encodeVehicleDetails, formatRefinements, getFinalSearchResponse, getSortingDetails } from '../../modules/search/search.helpers';
import { SearchResponse } from '@constructor-io/constructorio-node/src/types';
import { getUserParameters, getWholesaleFilter } from '../helpers';

export interface ProductsInterface extends ApiService {
    productDiscoverySearch(request: FastifyRequest): Promise<Partial<Product>>;
    getLowestPrice(products: ItemResponse[], key: string): number;
    getUpdatedPrices(id: number[] | string[], domain: string): Promise<UpdatePriceObject>;
}

export default class Products extends ApiService implements ProductsInterface {
    /** @inheritdoc */
    rtpi: RTPI;
    transformer: ProductsTransformerInterface;
    transformers: ProductsTransformer;
    constructor() {
        super();

        this.rtpi = new Rtpi();
        this.transformers = new ProductsTransformer();
    }

    /**
   * Search products with elastic search.
   *
   * @param {Object} queryParams
   *
   * @returns {Object<Promise>}
   */
    elsSearch(queryParams, options = {}) {
        return new Promise((resolve, reject) => {
            const sortOrder = SORT_PARAMS[queryParams?.sort ?? 'best-match'];

            this._elsSearchRequest(queryParams, options)
                .then((result: { items?}) => {
                    if (result.items === undefined) {
                        const error = {
                            message: 'Product Not Found',
                            code: 404,
                            status: 404,
                        };

                        return reject(error);
                    }

                    return resolve(this.transformers.transformElsProductResults(result, sortOrder));
                }).catch(error => reject(error));
        });
    }

    CIOBrowseSearch({ query, filterValue, unbxdParams, request, filterName, vehiclePageFilters = null, additionalFilters = {}, hiddenFacets = [], isBrowseCall = false }) {
        return new Promise((resolve, reject) => {
            const userParameters = getUserParameters(request)
            const { ["currently-selected-vehicle"]: currentSelectedVehicle = "{}" } = request?.cookies || {}
            const decodedSelectedVehicle = JSON.parse(decodeURIComponent(currentSelectedVehicle).replace(/'/g, '"'))
            const { itemperpage: resultsPerPage, sort, currentpage, vehicle } = unbxdParams
            if (!vehicle && request?.query?.vehicle) {
                delete request?.query?.vehicle
            }
            let updatedVehicleValue = vehicle;
            if (!vehicle && Object.keys(decodedSelectedVehicle)?.length && !request.query?.vehicle) {
                updatedVehicleValue = encodeVehicleDetails(decodedSelectedVehicle);
                request.query.vehicle = decodedSelectedVehicle;
            }
            const fitmentFilter = updatedVehicleValue ? createFitmentFilter(updatedVehicleValue) : {};
            const refinements = query?.refinements ? formatRefinements(query.refinements) : {}
            let filters
            if (vehiclePageFilters) filters = vehiclePageFilters
            else filters = { ...refinements, ...fitmentFilter, ...additionalFilters }
            const { sortBy, sortOrder } = getSortingDetails(sort);
            filters = { ...filters, ...getWholesaleFilter(request.query?.wos) }

            const force_index = query?.force_index
            const constructorIO = constructorInstance(force_index);
            constructorIO.browse.getBrowseResults(filterName, filterValue, {
                resultsPerPage,
                filters,
                page: currentpage,
                sortBy,
                sortOrder,
                hiddenFacets
            },
            userParameters
            ).then(response => {
                const filters = response?.request?.filters;
                if (filters?.year && filters?.make && filters?.model) {
                    request.query.vehicle = {
                        year: filters.year[0],
                        make: filters.make[0],
                        model: filters.model[0],
                        ...(filters?.submodel && { submodel: filters.submodel[0] }),
                        ...(filters?.cylinders && { cylinders: filters.cylinders[0] }),
                        ...(filters?.liter && { liter: filters.liter[0] }),
                    }
                }
                return resolve(getFinalSearchResponse(request, response as SearchResponse, filterValue, null, null, userParameters, isBrowseCall))
            }).catch(error => reject(error));
        });
    }



    /**
   * Get product details from elastic.
   *
   * @param {Object} queryParams
   * @param {Boolean} isPla
   *
   * @returns {Object<Promise>}
   */
    elsDetails(queryParams, isPla = false) {
        return new Promise((resolve, reject) => {
            this._elsDetailsRequest(queryParams)
                .then((details: { pricing?}) => {
                    const transformed = this.transformers.transformElsProductDetails(
                        details,
                        isPla,
                        details.pricing,
                    );

                    return resolve(transformed);
                })
                .catch(error => reject(error));
        });
    }

    async getProductAssets(sku, part) {
        return Promise.all([
            this.getProductImages(sku),
            this.getProductVideos(part),
        ])
            .then(([images, videos]) => ({ images, videos }))
            .catch(() => ({}));
    }

    async getProductImages(sku) {
        const { api, url } = cloudinaryConfig;
        const reqUrl = `${api}${url.list}:${sku}.json`;
        const opt = { timeout: TIMEOUTS.PRODUCT_IMAGES };

        return this.http.get(reqUrl, opt)
            .then((response) => {
                let images = response.data?.resources || null;

                if (images) {
                    images = images.sort((a, b) => {
                        const aImg = a.public_id || '';
                        const bImg = b.public_id || '';

                        return aImg.localeCompare(bImg);
                    })
                        .map(img => ({
                            img: `${api}${url.image}${img.public_id}`,
                            thumbnail: `${api}${url.thumbnail}${img.public_id}`,
                            public_id: img.public_id,
                        }));
                }

                return images;
            })
            .catch((error) => {
                console.log(JSON.stringify(error))

                return null;
            });
    }

    /**
   * Get Product Videos from Pimcore Managed Video IDs
   *
   * @notes
   *  - These assets are pulled from Pimcore objects/carparts.com/youtube
   *  - Videos should be a value YouTube Video ID
   * @links
   *  - http://localhost:3000/v1/pages?domain=carparts.com&uri=/manual-transmission/zumbrota-drivetrain/zbarmt290c3&blog=0&bot=0&section=above&getTools=0&getKits=0&isHfr=1&apikey=atpvGyxKcznNy
   *  - http://localhost:3000/v1/pages?domain=carparts.com&uri=/mirror/kool-vue/fd291er&blog=0&bot=0&section=above&getTools=0&getKits=0&isHfr=1&apikey=atpvGyxKcznNy
   * @param {String} part
   * @returns Array|null
   */
    async getProductVideos(part) {
        const query = {
            source: 'object',
            path: `/carparts.com/videos/${seoEncode(part)}`,
        };

        const reqUrl = `${this.baseUrl}${urls.SEO_CONTENTS}?${queryString.stringify(query, { encode: false })}`;

        const opt = {
            timeout: TIMEOUTS.PRODUCT_IMAGES,
            headers: {
                apikey: process.env.API_GATEWAY_KEY,
            },
        };

        return this.http.get(reqUrl, opt)
            .then((response) => {
                const videoIdsRaw = response.data?.results?.data?.Videos || '';
                const videoIds = videoIdsRaw ? videoIdsRaw.split('\n') : [];

                const videos = videoIds.filter(x => x).map(id => ({
                    public_id: id.trim(),
                    thumbnail: YOUTUBE.IMAGE.THUMBNAIL.replace(/{VIDEO-ID}/ig, id.trim()),
                    img: YOUTUBE.IMAGE.THUMBNAIL_MED.replace(/{VIDEO-ID}/ig, id.trim()),
                    source: 'youtube',
                }));

                return videos;
            })
            .catch((error) => {
                console.log(JSON.stringify(error))

                return null;
            });
    }



    /**
   * Search request promise with elastic search.
   *
   * @param {Object} queryParams
   *
   * @returns {Promise<Object>}
   */
    _elsSearchRequest(queryParams, opt: { timeout?} = {}) {
        return new Promise((resolve, reject) => {
            const url = `${process.env.SECURE_URL_GATEWAY}${urls.ELS_ESEARCH}`;
            const query = this._getElsSearchQuery(queryParams);
            const options = {
                headers: { ...this.headers, 'x-instart-isbot': this.isBot ? '1' : '0' },
                timeout: opt?.timeout || TIMEOUTS.SEARCH,
            };

            this.http
                .get(`${url}?${query}`, options)
                .then(response => this._elsExtractProductResultForSearch(response))
                .then((result) => {
                    if (result instanceof ApiError) {
                        throw result;
                    }

                    return resolve(result);
                })
                .catch(error => reject(
                    {
                        code: error.code || 403,
                        message: error.message || 'Unable to process the request.',
                    }
                ));
        });
    }

    _getElsSearchQuery(params) {
        const vehicles = {};
        const refinements = {};
        const paramResults: { refinements?, itemsperpage?, currentpage?, isSeo?, parts?, domain?} = { itemsperpage: 15, currentpage: 1 };
        paramResults['q'] = ''
        Object.entries(params).forEach(([key, value]: [string, string]) => {
            switch (key) {
                case 'q':
                    paramResults[key] = encode(value);
                    break;
                case 'vehicle':
                    Object.entries(value).forEach(([vehKey, vehVal]) => {
                        vehicles[ELS_VEHICLE_PARAMS[vehKey]] = vehVal
                        if (!value?.['submodel'] && !value?.['liter'] && !value?.['cylinders'])
                            paramResults['q'] += value[vehKey].toString() + ' '; // Append space after each value

                    });
                    paramResults[key] = vehicles;

                    break;
                case 'filters':
                    Object.entries(value).forEach(([filterKey, filterVal]: [string, string]) => {
                        if (filterKey !== 'universal') {
                            refinements[filterKey] = decode(filterVal);
                        }
                        if ((filterKey === 'part' || filterKey === 'brand') && value?.[filterKey]) {
                            paramResults['q'] += value[filterKey].toString() + ' '; // Append space after each value
                        }
                    });
                    paramResults.refinements = refinements;

                    break;
                case 'refinements':
                    Object.assign(refinements, value);
                    paramResults.refinements = refinements;
                    break;
                case 'sort':
                    paramResults[key] = value;
                    break;
                case 'itemperpage':
                    paramResults.itemsperpage = parseInt(value, 10);
                    break;
                case 'currentpage':
                    paramResults.currentpage = parseInt(value, 10);
                    break;
                case 'seo':
                    paramResults.isSeo = value;
                    break;
                case 'limit':
                    paramResults.itemsperpage = parseInt(value, 10);
                    break;
                case 'parts':
                    paramResults.parts = value;
                    break;
                default:
            }
        });

        paramResults['q'] = paramResults['q'] !== '' ? encode(paramResults['q'].trim()) : undefined
        paramResults.domain = this.getDomain(operationKeys.GET_PRODUCTS);

        return queryString.stringify(paramResults, { encodeValuesOnly: true });
    }

    _elsExtractProductResultForSearch(response) {
        const result = response?.data?.data?.products ?? {};
        const resultItems = result?.items ?? [];

        const hasNullResult = result === null || result === undefined || Object.keys(result).length === 0;
        const hasEmptyItems = hasNullResult || resultItems === null || resultItems === undefined || resultItems.length === 0;


        if (hasNullResult || hasEmptyItems) {
            return new ApiError('No Results.', 404, 404);
        }

        return result;
    }



    /**
   * Get product details request from elastic.
   *
   * @param {Object} queryParams
   *
   * @returns {Object<Promise>}
   */
    _elsDetailsRequest(queryParams) {

        return this._getElsPDPRequest(queryParams);
    }

    _getElsPDPRequest(queryParams) {
        return new Promise((resolve, reject) => {
            const operation = `?op=${operationKeys.ELS_GET_PRODUCT_DETAILS}`;
            const query = `&${this._getDetailsQuery(queryParams, true)}`;
            const url = `${this.elasticUrl}${urls.ELS_EPRODUCT}${operation}${query}`;
            const options = {
                headers: { ...this.headers, 'x-instart-isbot': this.isBot ? '1' : '0' },
                timeout: TIMEOUTS.PRODUCT_DETAILS,
            };

            this.http.get(url, options)
                .then(response => this._elsExtractProductResultForPDP(response))
                .then((response) => {
                    if (response instanceof ApiError) {
                        throw response;
                    }

                    const productAttributes = this.transformers._transformProductAttributes(
                        response.productAttributes,
                    );

                    return resolve({ ...response, productAttributes });
                })
                .catch(error => reject(
                    {
                        code: error.code || 403,
                        message: error.message || 'Unable to process the request.'
                    },
                ));
        });

    }

    _elsExtractProductResultForPDP(response) {
        const productDetails = response?.data?.data?.products[0] ?? {};

        const hasNullProducts = productDetails === null || productDetails === undefined || Object.keys(productDetails).length === 0;

        if (hasNullProducts) {
            return new ApiError('No Results.', 404, 404);
        }

        return productDetails;
    }


    _getDetailsQuery(params, isElasticSearch = false) {
        const vehicles = {};
        const paramResults: { brand?, domain?} = {};

        Object.entries(params).forEach(([key, value]) => {
            switch (key) {
                case 'vehicle':
                    Object.entries(value).forEach(([vehKey, vehVal]) => {
                        if (isElasticSearch) {
                            vehicles[vehKey] = vehVal;
                        } else {
                            vehicles[VEHICLE_PARAMS[vehKey]] = vehVal;
                        }
                    });
                    paramResults[key] = vehicles;
                    break;
                case 'filters':
                    Object.entries(FILTER_PARAMS).forEach(([paramsKey, paramsVal]) => {
                        if (value[paramsKey] !== undefined) {
                            if (paramsVal === 'isuniversal') {
                                paramResults[paramsVal] = FILTER_BOOLEAN[value[paramsKey]];
                            } else {
                                paramResults[paramsVal] = encodeURIComponent(value[paramsKey]);
                            }
                        }
                    });
                    break;
                case 'sku':
                case 'yearRange':
                    paramResults[key] = value;
                    break;
                case 'brand_name':
                    paramResults.brand = value;
                    break;
                default:
            }
        });



        if (!isElasticSearch) {
            paramResults.domain = this.getDomain(operationKeys.GET_PRODUCTS);
        }

        return queryString.stringify(paramResults, { encodeValuesOnly: true });
    }


    async productDiscoverySearch(request) {
        return searchHandler(request);
    }

    /**
   * Get updated prices.
   *
   * @param {Array|Integer} id
   * @param {String} domain
   *
   * @returns {Promise<Object>}
   */
    getUpdatedPrices(id: number[], domain: string) {
        return this.rtpi.setDomain(domain).getPrices(id);
    }


    getLowestPrice(products = []) {
        return this.transformers.getLowestPrice(products);
    }

    getPopularProduct(collection: Array<object> | object = [], params: Array<object> = [], limit = 5, type = 'Part',
        pageType = 'default') {
        const { POPULAR_PRODUCTS } = killSwitch;
        const isEnabled = POPULAR_PRODUCTS[pageType.toUpperCase()] || false;
        let refined = false;


        if (params.filter || params["refinements"]) {
            refined = true;
        }

        if (!isEnabled) {
            return [];
        }

        const data = () => new Promise((resolve, reject) => {
            if (!refined) {
                const refinements = collection["refinements"]?.available || [];
                const products = refinements.filter(refinement => refinement.name === type);
                const productList = products[0]?.values || [];
                const promises = [];
                const filterKey = (type === 'Part') ? 'filters.part' : 'filters.brand';
                const options = {
                    timeout: TIMEOUTS.POPULAR_PRODUCTS,
                };
                let counter = 0;
                productList.forEach((item) => {
                    const typeKey = item.text || '';
                    const requestParams = { ...params };
                    requestParams[filterKey] = typeKey;
                    requestParams['limit'] = 1;
                    if (typeKey !== '' && counter < limit) {
                        promises.push(this.elsSearch(requestParams, options).catch(() => ({})));
                        counter += 1;
                    }
                });

                const error = {
                    message: 'Popular Product Not Found',
                    code: 404,
                    status: 404,
                };

                Promise.all(promises)
                    .then((result) => {
                        if (result.length) {
                            resolve(this.transformers.transformElsProductItems(
                                result.filter(items => Object.keys(items).length !== 0),
                            ));
                        } else {
                            reject({
                                code: error.code || 403,
                                message: error.message || 'Unable to process the request.',
                            }
                            );
                        }
                    })
                    .catch((err) => {
                        resolve(err);
                    });
            }
        });


        return data;
    }

    _elsGetMultipleProducts(productIds, vehicle, filterByVehicle, caller) {
        if (!Array.isArray(productIds) || productIds.length === 0) {
            return Promise.resolve(null);
        }

        return () => new Promise((resolve, reject) => {
            const op = `?op=${operationKeys.ELS_GET_MULTIPLE_PRODUCTS}`;
            const products = `&productIds=[${productIds.toString()}]`;
            const vehicleData = Object.keys(vehicle).length === 0 ? '' : `&${this._getElsSearchQuery({ vehicle })}`;
            const query = `${vehicleData}${filterByVehicle}`;

            const url = `${this.elasticUrl}${urls.ELS_EPRODUCT}${op}${products}${query}`;

            const options = {
                headers: { ...this.headers, 'x-instart-isbot': this.isBot ? '1' : '0' },
                timeout: TIMEOUTS.KITS,
            };

            this.http.get(url, options)
                .then((response) => {
                    const data = response.data?.data?.products || null;

                    if (!data) {
                        if (caller === 'kit') {
                            return reject(
                                {
                                    code: 404,
                                    message: 'Kit Products not available.',


                                }
                            );
                        }

                        if (caller === 'crossSell') {
                            return reject(
                                {
                                    code: 404,
                                    message: 'Cross-Sell Products not available.',
                                }
                            );
                        }

                        if (caller === 'setkit') {
                            return reject(
                                {
                                    code: 404,
                                    message: 'Set/Kit Products not available.',
                                }
                            );
                        }

                        if (caller === 'skuMapping') {
                            return reject(
                                {
                                    code: 404,
                                    message: 'Sku Mapping Products not available.',
                                }
                            );
                        }
                    }

                    return resolve(data);
                })
                .catch((error) => {
                    if (caller === 'kit') {
                        reject(
                            {
                                code: error.code || 403,
                                message: `Kit-Error : ${error.message}` || 'Kit Products not available.',
                            }
                        );
                    }

                    if (caller === 'crossSell') {
                        reject(
                            {
                                code: error.code || 403,
                                message: `Cross-Sell-Error : ${error.message}` || 'Cross-Sell Products not available.',
                            }
                        );
                    }

                    if (caller === 'setkit') {
                        reject(
                            {
                                code: error.code || 403,
                                message: `Set-Kit-Error : ${error.message}` || 'Set/Kit Products not available.',


                            }
                        );
                    }

                    if (caller === 'skuMapping') {
                        reject(
                            {
                                code: error.code || 403,
                                message: `Sku-Mapping-Error : ${error.message}` || 'Sku Mapping Products not available.',
                            }
                        );
                    }
                });
        })
    }

    getFeaturedProducts(collection: Array<object> | object = [], params = [], limit = 5) {
        const refinements = collection["refinements"]?.available || [];
        const brands = refinements.filter(refinement => refinement.name === 'Brand');
        const brandList = brands[0]?.values || []
        const promises = [];
        const options = {
            timeout: TIMEOUTS.FEATURED_BRANDS,
        };

        const fn = () => new Promise((resolve, reject) => {
            let counter = 0;
            for (const item of brandList) {
                const brand = item.text || '';
                const requestParams = { ...params };
                requestParams["filters"] = { ...requestParams["filters"], brand: brand };
                requestParams["limit"] = 1;
                if (brand !== '' && counter < limit) {
                    promises.push(this.elsSearch(requestParams, options));
                    counter += 1;
                }
            }

            const error = {
                message: 'Featured Brand Not Found',
                code: 404,
                status: 404,
            };

            Promise.all(promises)
                .then((result) => {
                    if (result.length) {
                        resolve(this.transformers._transformFeaturedBrands(result));
                    } else {
                        reject(error);
                    }
                })
                .catch((err) => {
                    reject(err);
                });
        });


        return fn;
    }


}
