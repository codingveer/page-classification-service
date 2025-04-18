import Rtpi, { RTPI } from './Rtpi';
import ApiService from './ApiService';
import ProductsTransformer, { ProductsTransformerInterface } from './ProductsTransformer';
import queryString from 'qs';
import ApiError from './apiErrors';
import urls from './urls';
import operationKeys from './operationalKeys';
import {
    VEHICLE_PARAMS,
    FILTER_PARAMS,
    FILTER_BOOLEAN,
    ELS_VEHICLE_PARAMS,
} from './search-params';
import { cloudinaryConfig } from './pdp';
import TIMEOUTS from './timeouts';
import YOUTUBE from './youtube';
import { seoEncode } from './seoEncode';
import productsHandler from '../../modules/products/products.service';
import { encode } from './core/helpers';
import decode from './decode';

export interface ProductsInterface extends ApiService {
    getUpdatedPrices(id: number[] | string[], domain: string): Promise<any>;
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

    async getCloudinaryAssets(sku, config) {
        return Promise.all([
            config?.img ? this.getCloudinaryImages(sku) : [],
            config?.spin ? this.getCloudinary360(sku) : [],
            config?.vid ? this.getCloudinaryExternalVideos(sku) : [],
            config?.vid ? this.getCloudinaryInternalVideos(sku) : [],
            config?.doc ? this.getCloudinaryDocs(sku) : [],
        ])
            .then(([
                images,
                spinImages,
                externalVideos,
                internalVideos,
                documents,
            ]) => ({
                cloudinaryAssets: {
                    images,
                    spinImages,
                    externalVideos,
                    internalVideos,
                    documents,
                },
            }))
            .catch(() => ({}));
    }

    /**
     * Get images from Cloudinary
     * Images are required so it should not be cache in case of failure
     *
     * @param {String} sku Product ID
     * @returns {Array<Object>} Assets List. ref. https://cloudinary.com/documentation/list_assets
     */
    async getCloudinaryImages(sku) {
        const { api } = cloudinaryConfig;
        const reqUrl = `${api}/any/list/sku:${sku}.json`;
        const opt = { timeout: TIMEOUTS.PRODUCT_IMAGES };

        return this.http.get(reqUrl, opt)
            .then((response) => {
                const images = response?.data.resources || [];
                const filterAndTyped = images
                    .filter(resource => resource.resource_type !== 'video')
                    .map(resource => ({
                        ...resource,
                        asset_type: 'image',
                    }));

                return filterAndTyped;
            })
            .catch((error) => {
                console.log(error?.message)
                return [];
            });
    }

    /**
     * Get spin images from Cloudinary
     *
     * @param {String} sku Product ID
     * @link https://cld.partsimg.com/us-auto-parts-network-inc/image/list/sku:kvac30100_360spin.json
     * @returns {Array<Object>} Assets List. ref. https://cloudinary.com/documentation/list_assets
     */
    async getCloudinary360(sku) {
        const { api } = cloudinaryConfig;
        const reqUrl = `${api}/image/list/sku:${sku}_360spin.json`;
        const opt = { timeout: TIMEOUTS.PRODUCT_IMAGES };

        return this.http.get(reqUrl, opt)
            .then((response) => {
                const images = response?.data.resources || [];
                const filterAndTyped = images
                    .map(resource => ({
                        ...resource,
                        asset_type: 'spin_image',
                    }));

                return filterAndTyped;
            })
            .catch((error) => {
                console.log(error?.message)
                return [];
            });
    }

    /**
     * Get external videos from Cloudinary
     *
     * @param {String} sku Product ID
     * @link https://cld.partsimg.com/image/list/sku:JF960330_vidref.json
     * @returns {Array<Object>} Assets List. ref. https://cloudinary.com/documentation/list_assets
     */
    async getCloudinaryExternalVideos(sku) {
        const { api } = cloudinaryConfig;
        const reqUrl = `${api}/image/list/sku:${sku}_vidref.json`;
        const opt = { timeout: TIMEOUTS.PRODUCT_IMAGES };

        return this.http.get(reqUrl, opt)
            .then((response) => {
                const images = response?.data.resources || [];
                const filterAndTyped = images
                    .filter(resource => resource?.metadata || []).some(meta => meta.external_id.includes('video'))
                    .map(resource => ({
                        ...resource,
                        asset_type: 'externalVideo',
                    }));

                return filterAndTyped;
            })
            .catch((error) => {
                console.log(error?.message)
                return [];
            });
    }

    /**
     * Get internal videos from Cloudinary
     *
     * @param {String} sku Product ID
     * @returns {Array<Object>} Assets List. ref. https://cloudinary.com/documentation/list_assets
     */
    async getCloudinaryInternalVideos(sku) {
        const { api } = cloudinaryConfig;
        const reqUrl = `${api}/video/list/sku:${sku}.json`;
        const opt = { timeout: TIMEOUTS.PRODUCT_IMAGES };

        return this.http.get(reqUrl, opt)
            .then((response) => {
                const images = response?.data?.resources || [];
                const filterAndTyped = images
                    .map(resource => ({
                        ...resource,
                        asset_type: 'internalVideo',
                    }));

                return filterAndTyped;
            })
            .catch((error) => {
                console.log(error?.message)
                return [];
            });
    }

    /**
  * Get document assets from Cloudinary
  *
  * @param {String} sku Product ID
  * @link https://cld.partsimg.com/us-auto-parts-network-inc/any/list/sku:repn960335ss_doc.json
  * @returns {Array<Object>} Assets List. ref. https://cloudinary.com/documentation/list_assets
  */
    async getCloudinaryDocs(sku) {
        const { api } = cloudinaryConfig;
        const reqUrl = `${api}/any/list/sku:${sku}_doc.json`;
        const opt = { timeout: TIMEOUTS.PRODUCT_IMAGES };

        return this.http.get(reqUrl, opt)
            .then((response) => {
                const images = response?.data?.resources || [];
                const filterAndTyped = images
                    .map(resource => ({
                        ...resource,
                        asset_type: 'document',
                    }));

                return filterAndTyped;
            })
            .catch((error) => {
                console.log(error?.message)
                return [];
            });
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
        return productsHandler(queryParams)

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
        return productsHandler(request.query);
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

    _elsGetMultipleProducts(productIds, vehicle, filterByVehicle, caller) {
        if (!Array.isArray(productIds) || productIds.length === 0) {
            return Promise.resolve(null);
        }

        return productsHandler({ productIds: JSON.stringify(productIds), vehicle, op: operationKeys.ELS_GET_MULTIPLE_PRODUCTS })

        // return new Promise((resolve, reject) => {
        //     const op = `?op=${operationKeys.ELS_GET_MULTIPLE_PRODUCTS}`;
        //     const products = `&productIds=[${productIds.toString()}]`;
        //     const vehicleData = Object.keys(vehicle).length === 0 ? '' : `&${this._getElsSearchQuery({ vehicle })}`;
        //     const query = `${vehicleData}${filterByVehicle}`;

        //     const url = `${this.elasticUrl}${urls.ELS_EPRODUCT}${op}${products}${query}`;

        //     const options = {
        //         headers: { ...this.headers, 'x-instart-isbot': this.isBot ? '1' : '0' },
        //         timeout: TIMEOUTS.KITS,
        //     };

        //     this.http.get(url, options)
        //         .then((response) => {
        //             const data = response.data?.data?.products || null;

        //             if (!data) {
        //                 if (caller === 'kit') {
        //                     return reject(
        //                         {
        //                             code: 404,
        //                             message: 'Kit Products not available.',


        //                         }
        //                     );
        //                 }

        //                 if (caller === 'crossSell') {
        //                     return reject(
        //                         {
        //                             code: 404,
        //                             message: 'Cross-Sell Products not available.',
        //                         }
        //                     );
        //                 }

        //                 if (caller === 'setkit') {
        //                     return reject(
        //                         {
        //                             code: 404,
        //                             message: 'Set/Kit Products not available.',
        //                         }
        //                     );
        //                 }

        //                 if (caller === 'skuMapping') {
        //                     return reject(
        //                         {
        //                             code: 404,
        //                             message: 'Sku Mapping Products not available.',
        //                         }
        //                     );
        //                 }
        //             }

        //             return resolve(data);
        //         })
        //         .catch((error) => {
        //             if (caller === 'kit') {
        //                 reject(
        //                     {
        //                         code: error.code || 403,
        //                         message: `Kit-Error : ${error.message}` || 'Kit Products not available.',
        //                     }
        //                 );
        //             }

        //             if (caller === 'crossSell') {
        //                 reject(
        //                     {
        //                         code: error.code || 403,
        //                         message: `Cross-Sell-Error : ${error.message}` || 'Cross-Sell Products not available.',
        //                     }
        //                 );
        //             }

        //             if (caller === 'setkit') {
        //                 reject(
        //                     {
        //                         code: error.code || 403,
        //                         message: `Set-Kit-Error : ${error.message}` || 'Set/Kit Products not available.',


        //                     }
        //                 );
        //             }

        //             if (caller === 'skuMapping') {
        //                 reject(
        //                     {
        //                         code: error.code || 403,
        //                         message: `Sku-Mapping-Error : ${error.message}` || 'Sku Mapping Products not available.',
        //                     }
        //                 );
        //             }
        //         });
        // })
    }

}
