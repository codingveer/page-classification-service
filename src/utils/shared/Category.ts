import _ from 'lodash';
import queryString from 'qs';
import ApiService from './ApiService';
import TIMEOUTS from './configs/timeouts';
import { urls, } from './configs/services';
import operationKeys from './configs/services/operation-keys';
import CategoryTransformer from './transformers/CategoryTransformer';
import Seo from './Seo';
import browsGroupsHandler from '../../modules/itemGroups/itemGroups.service';
import { VehicleFilter } from '../../modules/recommendation/recommendation.type';

export default class Category extends ApiService {
    transformer: CategoryTransformer;
    seo: Seo;
    /** @inheritdoc */
    constructor() {
        super();

        this.transformer = new CategoryTransformer();
        this.seo = new Seo();
        this.http = this._getClient(TIMEOUTS.CATALOG_2);
    }

    /**
   * Get categories from Elastic Cluster.
   *
   * @returns {Object<Promise>}
   */
    getElsCategory(query = '', transformType = 'elsNavCategories') {

        return this._getELS(
            this.categoryApiUrl,
            urls.ELS_PART_CATEGORIES,
            query,
            this._transformerWithImage(this.transformer, transformType),
        );
    }

    _arrangeCategories(categories, categoryList) {
        const newDataCategory = [];
        _.forEach(categoryList, (list) => {
            _.forEach(categories, (data) => {
                const categoryData = data;
                if (categoryData.text === list) {
                    newDataCategory.push(categoryData);
                }
            });
        });

        return newDataCategory;
    }

    /**
   * Get elastic related parts
   * @param {Object} query
   * @param {Object} attributes
   *
   * @returns {Object<Promise>}
   */
    getElsRelatedParts(query = '', attributes) {
        return new Promise((resolve, reject) => {
            this.getElsCategory(query, 'elsCategoryParts')
                .then((dataResult) => {
                    resolve(this.transformer._transformRelatedParts(dataResult, attributes));
                }).catch((error) => {
                    reject(error);
                });
        });
    }

    getUrlSource(slug) {
        return new Promise((resolve, reject) => {
            this._get(
                urls.SEO36,
                this._getUrlSourceLookupQuery(slug),
                operationKeys.SEO.URL_SOURCE_LOOKUP,
                this._transformerWithImage(this.transformer, 'transformLookUp'),
                TIMEOUTS.SEO,
            ).then((result) => {
                resolve(result);
            }).catch((error) => {
                reject(error);
            });
        });
    }

    _getUrlSourceLookupQuery(slug) {
        const operation = operationKeys.SEO.URL_SOURCE_LOOKUP;
        const data = {
            site: this.getDomain(operation),
            source: 'cms-curl',
            prettyUrl: slug,
        };

        return queryString.stringify({
            op: operation,
            data: JSON.stringify(data),
            format: 'json',
        }, { encode: true });
    }

    getCIOCategories(request, vehicleNode?: VehicleFilter) {
        return browsGroupsHandler(request, vehicleNode)
    }
}
