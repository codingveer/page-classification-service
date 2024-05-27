import {
    replace, get, toUpper, template,
} from 'lodash';
import { plural } from 'pluralize';
import ApiService from './ApiService';
import TIMEOUTS from './configs/timeouts';
import { headings, killSwitch } from './configs/services/headings';
import { isFalsy } from './core/helpers';
import {  urls } from './configs/services';


export default class Headings extends ApiService {
    /** @inheritdoc */

    config: object;
    constructor() {
        super();

        this.config = headings;
    }

    /**
   * Heading for shopByModels node.
   *
   * @param {String} modelName
   *
   * @returns {String}
   */
    shopByModels(modelName) {
        return `${modelName} Models`;
    }

    /**
   * Returned value for this is the same witht he page.header
   *
   * @param {String} partName
   *
   * @returns {String}
   */
    topParts(partName) {
        return partName;
    }

    /**
   * Articles header.
   *
   * @param {String} articleHeader
   *
   * @returns {String}
   */
    articles(articleHeader) {
        return articleHeader;
    }

    /**
   * Products node heading.
   *
   * @param {Object} attributes
   * @param {string} [stringAppend='']
   *
   * @returns {String}
   */
    products(attributes, stringAppend = '', stringPreAppend = '') {
        const productHeading = '';
        const attr = attributes;
        const stringParts = [];
        const hasPart = ('part' in attr && 'part_name' in attr.part);
        if (stringPreAppend) {
            stringParts.push(stringPreAppend);
        } else {
            stringParts.push(productHeading);
        }

        if ('brand' in attr && 'brand_name' in attr.brand) {
            stringParts.push(attr.brand.brand_name);
        }

        if ('year' in attr && 'year' in attr.year) {
            stringParts.push(attr.year.year);
        }

        if ('make' in attr && 'make_name' in attr.make) {
            stringParts.push(attr.make.make_name.trim());
        }

        if ('model' in attr && 'model_name' in attr.model) {
            stringParts.push(attr.model.model_name.trim());
        }

        if ('part' in attr && 'part_name' in attr.part) {
            stringParts.push(attr.part.part_name.trim());
        }

        stringParts.push(stringAppend);

        return !hasPart ? `${stringParts.join(' ')}`.trim()
            : plural(`${stringParts.join(' ')}`.trim());
    }

    /**
   * Get value for header node
   *
   * @param {String} pageType
   * @param {Object} params
   *
   * @returns {Promise<Object|Null>}
   */
    getPageHeader(pageType, params) {
        const fn = () => new Promise((resolve, reject) => {
            if (pageType === 'category') {
                return resolve({ page: this.getCategoryPageHeader(params) });
            }

            const url = `${this.baseUrl}${urls.PAGE_HEADER}${pageType}`;
            const body = { site: this.getDomain(), data: params };

            return this._post(url, body, TIMEOUTS.SEO_NEXUS)
                .then((response:{data?}) => {
                    const { data } = response;

                    if (isFalsy(data)) {
                        return resolve(null);
                    }

                    const rawHeader = get(data, 'data.header', '');
                    const header = replace(decodeURIComponent(rawHeader), /(<([^>]+)>)/ig, '');
                    const pluraLizedHeader = get(killSwitch, toUpper(pageType)) ? plural(header) : header;

                    return resolve(Object.assign(data, { page: pluraLizedHeader }));
                })
                .catch(error => reject(error));
        });

        return fn()
    }

    /**
   * Extract category page header.
   *
   * @param {Object} params
   *
   * @returns {String}
   */
    getCategoryPageHeader(params) {
        const defaultHeader = get(params, 'attributes.tlc.tlc_category_name', '');
        const header = replace(
            get(params, 'attributes.cat.cat_category_name', defaultHeader),
            /(<([^>]+)>)/ig,
            '',
        );

        return header;
    }

    /**
   * Construct header for customer reviews.
   *
   * @param {Object} pageAttr
   * @param {Object} pageType
   *
   * @returns {String}
   */
    getReviewHeader(pageAttr, pageType) {
        let prefix = '';

        switch (pageType) {
            case 'part':
                prefix = get(pageAttr, 'part.part_name', '');
                break;

            case 'make':
                prefix = get(pageAttr, 'make.make_name', '');
                break;

            case 'brand':
                prefix = get(pageAttr, 'brand.brand_name', '');
                break;

            case 'make_part':
                prefix = get(pageAttr, 'make.make_name', '');
                prefix += ` ${get(pageAttr, 'part.part_name', '')}`;
                break;

            case 'make_model':
                prefix = get(pageAttr, 'make.make_name', '');
                prefix += ` ${get(pageAttr, 'model.model_name', '')}`;
                break;

            case 'brand_part':
                prefix = get(pageAttr, 'brand.brand_name', '');
                prefix += ` ${get(pageAttr, 'part.part_name', '')}`;
                break;

            case 'make_model_part':
                prefix = get(pageAttr, 'make.make_name', '');
                prefix += ` ${get(pageAttr, 'model.model_name', '')}`;
                prefix += ` ${get(pageAttr, 'part.part_name', '')}`;
                break;

            case 'year_make_model_part':
                prefix = get(pageAttr, 'year.year', '');
                prefix += ` ${get(pageAttr, 'make.make_name', '')}`;
                prefix += ` ${get(pageAttr, 'model.model_name', '')}`;
                prefix += ` ${get(pageAttr, 'brand.brand_name', '')}`;
                prefix += ` ${get(pageAttr, 'part.part_name', '')}`;
                break;

            default:
        }

        return `${prefix} Customer Reviews`.trim();
    }


    /**
   * Construct header for customer reviews.
   *
   * @param {Object} pageAttr
   * @param {Object} pageType
   *
   * @returns {String}
   */
    getShopByYearHeader() {
        return 'Vehicle Years';
    }

    /**
   * Get Static Headings.
   *
   * @param {String} key
   *
   * @returns {String}
   */
    get(key = 'default') {
        return get(this.config, key, null);
    }


    getcompiled(key, attributes = {}, suffix = '') {
        const headingTemplate = template(this.get(key));
        const transformed = headingTemplate(attributes);

        if (suffix) {
            return `${transformed} ${suffix}`;
        }

        return transformed;
    }
}
