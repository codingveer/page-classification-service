import queryString from 'qs';
import ApiError  from './apiErrors';
import urls from './urls';
import operationKeys  from './operationalKeys';
import {
    VEHICLE_PARAMS,
    FILTER_PARAMS,
    ELS_VEHICLE_PARAMS,
    FILTER_BOOLEAN,
    SORT_PARAMS,
    ATTRIBUTE_PARAM,
} from './search-params';
import { cloudinaryConfig } from './pdp';
import TIMEOUTS from './timeouts';
import { killSwitch } from './killSwitch';
import YOUTUBE from './youtube';
import {  seoEncode } from './seoEncode';
import Rtpi from './Rtpi';
import ApiService from './ApiService';
import ProductsTransformer from './ProductsTransformer';
// import { ProductImageError } from '../errors/classes/api/ProductImageError';
// import { ProductVideoError } from '../errors/classes/api/ProductVideoError';

export default class Products extends ApiService {
    /** @inheritdoc */
    rtpi: any;
    transformer: any;
    constructor() {
        super();

        this.rtpi = new Rtpi();
        this.transformer = new ProductsTransformer();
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
                .then((result: any) => {
                    if (result.items === undefined) {
                        const error = {
                            message: 'Product Not Found',
                            code: 404,
                            status: 404,
                        };

                        return reject(error);
                    }

                    return resolve(this.transformer.transformElsProductResults(result, sortOrder));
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
                .then((details: any) => {
                    const transformed = this.transformer.transformElsProductDetails(
                        details,
                        isPla,
                        details.pricing,
                    );

                    return resolve(transformed);
                })
                .catch(error => reject(error));
        });
    }

    /**
   * Search request promise with elastic search.
   *
   * @param {Object} queryParams
   *
   * @returns {Promise<Object>}
   */
    _elsSearchRequest(queryParams, opt: any = {}) {
        return new Promise((resolve, reject) => {
            const url = `https://api-cp.carparts-stag.io/${urls.ELS_ESEARCH}`;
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

                    const productAttributes = this.transformer._transformProductAttributes(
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

    /**
   * Get updated prices.
   *
   * @param {Array|Integer} id
   * @param {String} domain
   *
   * @returns {Promise<Object>}
   */
    _getUpdatedPrices(id, domain) {
        return this.rtpi.setDomain(domain).getPrices(id);
    }

    /**
   * Create els search query string from params.
   *
   * @param {Object} params
   *
   * @return {String}
   */
    _getElsSearchQuery(params) {
        const vehicles = {};
        const refinements = {};
        const paramResults: any = { itemsperpage: 15, currentpage: 1 };

        Object.entries(params).forEach(([key, value]: any) => {
            switch (key) {
                case 'q':
                    paramResults[key] = encodeURIComponent(value);
                    break;
                case 'vehicle':
                    Object.entries(value).forEach(([vehKey, vehVal]) => {
                        vehicles[ELS_VEHICLE_PARAMS[vehKey]] = vehVal;
                    });
                    paramResults[key] = vehicles;
                    break;
                case 'filters':
                    Object.entries(value).forEach(([filterKey, filterVal]: any) => {
                        if (filterKey !== 'universal') {
                            refinements[filterKey] = encodeURIComponent(filterVal);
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
    

        paramResults.domain = this.getDomain(operationKeys.GET_PRODUCTS);

        return queryString.stringify(paramResults, { encodeValuesOnly: true });
    }

    /**
   * Create search query string from params.
   *
   * @param {Object} params
   *
   * @return {String}
   */
    _getSearchQuery(params) {
        const vehicles = {};
        const paramResults: any = { rows: 15 };

        Object.entries(params).forEach(([key, value]: any) => {
            switch (key) {
                case 'q':
                    paramResults[key] = encodeURIComponent(value);
                    break;
                case 'vehicle':
                    Object.entries(value).forEach(([vehKey, vehVal]) => {
                        vehicles[VEHICLE_PARAMS[vehKey]] = vehVal;
                    });
                    paramResults[key] = vehicles;
                    break;
                case 'attributes':
                    Object.entries(value).forEach(([attrKey, attrVal]: any) => {
                        paramResults[ATTRIBUTE_PARAM + attrKey] = encodeURIComponent(attrVal);
                    });
                    break;
                case 'filters':
                    Object.entries(FILTER_PARAMS).forEach(([paramsKey, paramsVal]) => {
                        if (value[paramsKey] !== undefined) {
                            paramResults[paramsVal] = encodeURIComponent(value[paramsKey]);
                        }
                    });
                    break;
                case 'sort':
                    paramResults[key] = SORT_PARAMS[value] || value;
                    break;
                case 'itemperpage':
                    paramResults.rows = parseInt(value, 10);
                    break;
                case 'currentpage':
                    paramResults.start = parseInt(value, 10);
                    break;
                case 'PN':
                    paramResults.PN = value;
                    break;
                case 'seo':
                    paramResults.isSeo = value;
                    break;
                case 'skipq':
                    paramResults.skipq = value;
                    break;
                case 'limit':
                    paramResults.rows = parseInt(value, 10);
                    break;
                case 'part_name':
                    paramResults.part_name = value;
                    break;
                case 'Nu':
                    paramResults.Nu = value;
                    delete paramResults.rows;
                    break;
                default:
            }
        });
    

        paramResults.domain = this.getDomain(operationKeys.GET_PRODUCTS);

        return queryString.stringify(paramResults, { encodeValuesOnly: true });
    }

    /**
   * Create search query string from params.
   *
   * @param {Object} params
   *
   * @return {String}
   */
    _getDetailsQuery(params, isElasticSearch = false) {
        const vehicles = {};
        const paramResults: any = {};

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

    /**
   * Extract product result for endeca.
   *
   * @param {Object} response
   *
   * @returns {Object|Array|ApiError}
   */
    _extractProductResult(response) {
        const { data } = response;

        const hasResult = data && data.results;
        const hasResultError = hasResult && data.results.error;

        if (hasResultError) {
            const { message } = data.results.error;
            const status = data.results.error.status_code;
            const customCode = data.results.error.custom_code;

            return new ApiError(message, customCode, status);
        }


        const emptyResult = !hasResult;
        if (emptyResult) {
            return new ApiError('Payload is empty please check the parameters.', 404, 404);
        }

        const result = data.results;

        if (result === '') {
            return new ApiError('No Results.', 404, 404);
        }

        return result;
    }

    /**
   * Extract product result from elastic for PDP.
   *
   * @param {Object} response
   *
   * @returns {Object|Array|ApiError}
   */
    _elsExtractProductResultForPDP(response) {
        const productDetails = response?.data?.data?.products[0] ?? {};

        const hasNullProducts = productDetails === null || productDetails === undefined || Object.keys(productDetails).length === 0;

        if (hasNullProducts) {
            return new ApiError('No Results.', 404, 404);
        }

        return productDetails;
    }

    /**
   * Extract product result from elastic for search.
   *
   * @param {Object} response
   *
   * @returns {Object|Array|ApiError}
   */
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
   * Temporary limit Refinements
   *
   * @param {Object} products
   * @param {Object} prooptionsducts
   *
   * @return {Object}
   */
    refinementLimiter(products: any = [], options = [{ name: 'Part', limit: 15 }]) {
        const refinements = products?.refinements?.available ?? [];
        const collection = [];

        refinements.forEach(refinement => {
            const item: any = {};
            const name = refinement.name || false;
            const values = refinement.values || false;
    
            const option = options.find(o => o.name === name);
            const nodeLimit = option?.limit || false;
            const nodeName = option?.name || false;
    
            if (nodeLimit && nodeName) {
                const newValues = values.slice(0, nodeLimit);
                item.name = name;
                item.values = newValues;
            } else {
                item.name = name;
                item.values = values;
            }
    
            collection.push(item);
        });
    


        products.refinements.available = collection;

        return products;
    }

    /* Get Featured Brands
   *
   * @param {Object} collection
   * @param {Object} params
   *
   * @returns {Array}
   */
    getFeaturedProducts(collection: any = [], params = [], limit = 5) {
        const self = this;
        const refinements = collection.refinements?.available || [];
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
                const requestParams: any = { ...params };
                requestParams.filters = { ...requestParams.filters, brand: brand };
                requestParams.limit = 1;
                if (brand !== '' && counter < limit) {
                    promises.push(self.elsSearch(requestParams, options));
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
                        resolve(self.transformer._transformFeaturedBrands(result));
                    } else {
                        reject(error);
                    }
                })
                .catch((err) => {
                    reject(err);
                });
        });
  

        return  fn;
    }

    /**
  *
  * @param {Array} productIds
  * @param {Object} vehicle
  * @param {String} filterByVehicle
  * @param {String} caller
  *
  * @returns {Array<Promise>}
  */
    _elsGetMultipleProducts(productIds, vehicle, filterByVehicle, caller) {
        if (!Array.isArray(productIds) || productIds.length === 0) {
            return Promise.resolve(null);
        }

        return  () => new Promise((resolve, reject) => {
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
                                    code:404,
                                    message: 'Kit Products not available.',
                    
                    
                                }
                            );
                        }

                        if (caller === 'crossSell') {
                            return reject(
                                {
                                    code:404,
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
                                    code:404,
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
                                code:error.code || 403,
                                message: `Set-Kit-Error : ${error.message}` || 'Set/Kit Products not available.',
                  
                  
                            }
                        );
                    }

                    if (caller === 'skuMapping') {
                        reject(
                            {
                                code:error.code || 403,
                                message: `Sku-Mapping-Error : ${error.message}` || 'Sku Mapping Products not available.',
                            }
                        );
                    }
                });
        })
    }


    getLowestPrice(products = [], key = 'pricing.regular_price') {
        return this.transformer.getLowestPrice(products, key);
    }

    /**
   * Search products with elastic search.
   *
   * @param {Object} queryParams
   *
   * @returns {Object<Promise>}
   */
    getTopSkusByPartNames(queryParams) {
        return new Promise((resolve, reject) => {
            const sortOrder = SORT_PARAMS[queryParams.sort || 'best-match'];

            () => this.getTopSkusByPartNamesRequest(queryParams)
                .then((result: any) => {
                    if (result.items === undefined) {
                        const error = {
                            message: 'Maintenance Search Products Not Found',
                            code: 404,
                            status: 404,
                        };

                        return reject(error);
                    }

                    return resolve(this.transformer.transformElsProductResults(result, sortOrder));
                })
                .catch(error => reject(error));
        });
    }

    /**
   * Search request promise with elastic search.
   *
   * @param {Object} queryParams
   *
   * @returns {Promise<Object>}
   */
    getTopSkusByPartNamesRequest(queryParams) {
        return new Promise((resolve, reject) => {
            const url = `${this.elasticUrl}${urls.ELS_GET_TOP_SKUS_BY_PARTNAMES}`;
            const query = this._getElsSearchQuery(queryParams);
            const options = {
                headers: { ...this.headers, 'x-instart-isbot': this.isBot ? '1' : '0' },
                timeout: TIMEOUTS.SEARCH,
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

    /**
   * Get product images from cloudinary
   *
   * @param {String} sku
   *
   * @returns {Promise<Array|Null>}
   */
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
                console.log(error)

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
                console.log(error)

                return null;
            });
    }

    /**
   * Get aggregated assets
   *
   * @param {String} sku
   * @param {String} part
   * @returns Promise
   */
    async getProductAssets(sku, part) {
        return Promise.all([
            this.getProductImages(sku),
            this.getProductVideos(part),
        ])
            .then(([images, videos]) => ({ images, videos }))
            .catch(() => ({}));
    }

    /* Get Popular Products
   *
   * @param {Object} collection
   * @param {Object} params
   *
   * @returns {Array}
   */
    getPopularProduct(collection: any = [], params: any = [], limit = 5, type = 'Part',
        pageType = 'default', uri) {
        const { POPULAR_PRODUCTS } = killSwitch;
        const isEnabled = POPULAR_PRODUCTS[pageType.toUpperCase()] || false;
        let refined = false;


        if (params.filter || params.refinements) {
            refined = true;
        }

        if (!isEnabled) {
            return [];
        }

        const data = () => new Promise((resolve, reject) => {
            if (!refined) {
                const self = this;
                const refinements = collection.refinements?.available || [];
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
                    requestParams.limit = 1;
                    if (typeKey !== '' && counter < limit) {
                        promises.push(self.elsSearch(requestParams, options).catch(() => ({})));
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
                            resolve(self.transformer.transformElsProductItems(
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
}
