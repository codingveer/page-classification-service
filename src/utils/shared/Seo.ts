import queryString from 'qs';
import TIMEOUTS from '../shared/configs/timeouts';
import SeoApiService from './SeoApiService';
import urls from '../shared/configs/services/urls';
import { operationKeys } from '../shared/configs/services';
import VehicleTransformer from '../shared/transformers/VehicleTransformer';
import BrandTransformer from '../shared/transformers/BrandTransformer';
import SeoTransformer from '../shared/transformers/SeoTransformer';
import CategoryTransformer from '../shared/transformers/CategoryTransformer';
import Vehicle from './Vehicle';

export default class Seo extends SeoApiService {
    vehicleTransformer: VehicleTransformer;
    brandsTransformer: BrandTransformer;
    seoTransformer: SeoTransformer;
    categoryTransformer: CategoryTransformer;
    vehicles: Vehicle

    /** @interitdoc */
    constructor() {
        super();

        this.vehicleTransformer = new VehicleTransformer();
        this.brandsTransformer = new BrandTransformer();
        this.seoTransformer = new SeoTransformer();
        this.categoryTransformer = new CategoryTransformer();
        this.vehicles = new Vehicle();
        this.http = this._getClient(String(TIMEOUTS.CATALOG_2));
    }

    /**
   * Get top brands.
   *
   * @param {Integer} limit
   *
   * @returns {Object<Promise>}
   */
    topBrands(limit = 10) {
        return this._getTopItems(limit, 'topBrands', this.brandsTransformer);
    }

    /**
   * Get top parts.
   *
   * @param {Integer} limit
   * @param {Object} pageAttr
   *
   * @returns {Object<Promise>}
   */
    topParts(limit = 10, pageAttr) {
        return this._getTopItems(limit, 'topParts', this.vehicleTransformer, pageAttr);
    }

    /**
   * Get top makes.
   *
   * @param {Integer} limit
   *
   * @returns {Object<Promise>}
   */
    topMakes(limit = 10) {
        return this._getTopItems(limit, 'topMakes', this.vehicleTransformer);
    }

    /**
   * Contain the string format of the uri
   *
   * @param {String} uri
   *
   * @returns {String}
   */
    getCanonicalUrl(uri) {
        return uri;
    }

    /**
   * Get static data content for home.
   *
   * @return {Promise<Object>}
   */
    getStaticDataContent() {
        const fn = () => new Promise((resolve, reject) => {
            this
                ._get(
                    urls.SEO_CONTENTS,
                    this._getStaticDataContentQuery(),
                    operationKeys.GET_CONTENTS,
                    this._transformerWithImage(this.seoTransformer, 'transformHomeStaticData'),
                    TIMEOUTS.SEO_NEXUS,
                )
                .then(result => resolve(result))
                .catch(error => reject(error));
        });

        return fn();
    }

    /**
   * Get CMS document content.
   *
   * @param {Object} path eg: { pageType: 'year_make_model', uri: 'ford/f-150/2012'}
   *
   * @return {Promise<Object>}
   */
    getStaticDocumentContent(path) {
        const fn = () => new Promise((resolve, reject) => {
            this
                ._get(
                    urls.SEO_CONTENTS,
                    this._getDocumentContentQuery(path),
                    operationKeys.GET_CONTENTS,
                    this._transformerWithImage(this.seoTransformer, 'transformDocumentPage'),
                    TIMEOUTS.SEO_NEXUS,
                )
                .then(result => resolve(result))
                .catch(error => reject(error));
        });

        return fn();
    }

    /**
   * Perform the request for getting top brands|parts|makes.
   *
   * @param {Integer} limit
   * @param {String} pageType
   * @param {Object} transformer
   * @param {Object} pageAttr
   *
   * @returns {Object<Promise>}
   */
    _getTopItems(limit, pageType, transformer, pageAttr?) {
        const domain = this.getDomain();

        return this._get(
            urls.SEO,
            this._getTopQuery(limit, pageType),
            operationKeys.GET_TOP_SEO,
            null,
            TIMEOUTS.SEO,
        ).then(result => transformer[pageType](result, domain, pageAttr));
    }

    /**
   * Static data content query.
   *
   * @returns {String}
   */
    _getStaticDataContentQuery() {
        const domain = this.getDomain();

        return queryString.stringify({
            source: 'object',
            path: `/${domain}/contents/home`,
        }, { encode: false });
    }

    /**
   * document content query.
   *
   * @param {Object} path eg: { pageType: 'year_make_model', uri: 'ford/f-150/2012'}
   *
   * @returns {String}
   */
    _getDocumentContentQuery(path) {
        const domain = this.getDomain();
        const { pageType, uri } = path;
        const newUri = uri.split('/').join('~');

        return queryString.stringify({
            source: 'doc',
            path: `/${domain}/${pageType}/${newUri}`,
        }, { encode: false });
    }

    /**
   * Query uri for getting top brands|parts|makes.
   *
   * @param {Integer} limit
   * @param {String} pageType
   *
   * @returns {String}
   */
    _getTopQuery(limit, pageType) {
        const operation = operationKeys.GET_TOP_SEO;

        return queryString.stringify({
            op: operation,
            data: JSON.stringify({
                site: this.getDomain(operation),
                page_type: pageType,
                limit,
            }),
        }, { encode: false });
    }

    /**
   * Get related data from elastic search
   *
   * @param { String } pageType
   * @param { Object } requestParams
   *
   * @returns {Array}
   */
    getRelatedData(pageType, requestParams) {
        const query = queryString.stringify({
            pagetype: pageType,
            ...requestParams,
        }, { encode: false });

        const fn = () => this._getELS(
            this.elasticUrl,
            urls.ELS_SEO_REFINEMENTS,
            query,
            this._transformerWithImage(this.seoTransformer, 'getRefinedData'),
        )
            .then(result => result)
            .catch((error) => {
                throw error;
            });

        return fn();
    }

    transformShopByModels(shopBYmodels, featuredModels) {
        return this.seoTransformer.transformShopByModels(shopBYmodels, featuredModels);
    }

    transformShopByYears(shopByYears, make, model) {
        return this.seoTransformer.transformShopByYears(shopByYears, make, model);
    }
}
