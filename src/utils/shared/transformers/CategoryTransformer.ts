import _ from 'lodash';
import { seoEncode, getTextByPageAttr } from '../core/helpers';
import Image from '../core/Image';

export default class CategoryTransformer {
    /**
   * Transform result into required key data.
   *
   * @param {Object} result
   *
   * @returns {Array}
   */
    elsNavCategories(result) {
        const data = _.get(result, 'data.data.navigationCategories', []);

        return data;
    }

    /**
   * Transform result into required key data.
   *
   * @param {Object} result
   *
   * @returns {Array}
   */
    elsCategoryParts(result) {
        const data = _.get(result, 'data.data.categoryParts', []);

        return data;
    }

    /**
   * Transform result into required key data.
   *
   * @param {Object} result
   *
   * @returns {Array}
   */
    elsCategories(result) {
        const data = _.get(result, 'data.data.categories', []);

        return data;
    }

    homeCategories(items, domain) {
        if (!_.isObject(items)) {
            return [];
        }

        const result = [];

        _.each(items, (set, name) => {
            const sub: { text: string, link?: string, categories?: object } = { text: name };

            sub.link = `/${seoEncode(name)}`;
            sub.categories = this._transformCategoriesForVLP(set, name, domain);

            result.push(sub);
        });

        return result;
    }

    transformVLP(items, domain) {
        if (!_.isObject(items)) {
            return [];
        }

        const result = [];

        _.each(items, (set, name) => {
            const sub: { text: string, link?: string, categories?: object } = { text: name };

            sub.link = `/${seoEncode(name)}`;
            sub.categories = this._transformCategoriesForVLP(set, name, domain);

            result.push(sub);
        });

        return result;
    }

    _transformCategoriesForVLP(collection, topCategory, domain) {
        const result = [];
        _.each(collection, (key, value) => {
            result.push({
                text: value,
                image: Image.url(value, domain),
                link: `/${seoEncode(value)}`,
            });
        });

        return result;
    }

    /**
   * Transform sub level category.
   *
   * @param {Array} collection
   * @param {String} domain
   *
   * @returns {Array<Object>}
   */
    _transformSubLevel(collection, domain) {
        const result = [];

        _.each(collection, (name) => {
            result.push({
                text: name,
                image: Image.url(name, domain),
            });
        });

        return result;
    }

    /**
   * Get the key to use for the category sub level.
   *
   * @param {Integer} level
   *
   * @returns {String|Null}
   */
    _getSubLevelKey(level) {
        switch (level) {
            case 1:
                return 'categories';
            case 2:
                return 'subcategories';
            case 3:
                return 'partnames';
            default:
                return null;
        }
    }

    transformLookUp(data) {
        return data;
    }

    /**
   * Transform related catgories.
   *
   * @param {Array} categories
   * @param {String} domain
   * @param {Array} params
   *
   * @returns {Array}
   */
    transformRelatedCategories(categories, domain, params) {
        const result = [];
        const attr = params;

        _.each(categories, (name) => {
            const url = this._createUrl(name.part_name, params);
            attr.part = name.part_name;

            result.push({
                text: getTextByPageAttr(attr),
                link: url,
                image: Image.url(name.part_name, domain),
            });
        });

        return result;
    }

    /**
   * Constract categories url.
   *
   * @param {String} category
   * @param {Array} params
   *
   * @returns {String}
   */
    _createUrl(category, params) {
        let url = `/${seoEncode(category)}`;

        if (!_.isUndefined(params.year)) {
            url += `/${seoEncode(params.year)}`;
        }

        if (!_.isUndefined(params.make)) {
            url += `/${seoEncode(params.make)}`;
        }

        if (!_.isUndefined(params.model)) {
            url += `/${seoEncode(params.model)}`;
        }

        return url;
    }

    /**
   * Transform related parts
   * @param {String} topTier
   * @param {String} secondTier
   * @param {Object} attributes
   *
   * @returns {Array}
   */
    _transformRelatedParts(dataResult, attributes) {
        const part = _.get(attributes, 'part', '');
        const make = _.get(attributes, 'make', '');
        const model = _.get(attributes, 'model', '');
        const year = _.get(attributes, 'year', '');
        const partIndex = _.findIndex(dataResult, result => result.text === decodeURI(part));

        if (partIndex === -1) {
            return [];
        }

        const median = 3;
        let start = partIndex - median;
        let end = partIndex + median;
        const startDebt = Math.abs(partIndex - median);
        const endDebt = (partIndex + median) - (dataResult.length - 1);

        if (Math.sign(partIndex - median) === -1) {
            end += startDebt;
            start = 0;
        }
        if (partIndex + median > dataResult.length - 1) {
            start = start - endDebt < 0 ? 0 : start - endDebt;
        }
        const upper = _.slice(dataResult, start, partIndex);
        const lower = _.slice(dataResult, partIndex + 1, end + 1);

        const relatedParts = _.sortBy(_.concat(upper, lower), 'text');
        const relatedPartsFinal = [];

        _.forEach(relatedParts, (relatedPart) => {
            const textArr = [
                year,
                make,
                model,
                relatedPart.text,
            ];
            const linkArr = [
                relatedPart.link,
                seoEncode(make),
                seoEncode(model),
                seoEncode(year),
            ];

            relatedPartsFinal.push({
                text: _.filter(textArr, val => val).join(' '),
                image: relatedPart.image,
                link: _.filter(linkArr, val => val).join('/'),
            });
        });

        return relatedPartsFinal;
    }
}
