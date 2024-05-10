import _ from 'lodash';
import { decodeHTML } from 'entities';
import { isFalsy } from '../core/helpers';

export default class PageTransformer {
    /**
   * Transform Page Type api response.
   *
   * @param {Object} result
   *
   * @return {Object}
   */
    attributes(result) {
        return result;
    }

    /**
   * Retrieve the page related data such as attributes and articles
   *
   * @param {Object} result
   *
   * @return {Object}
   */
    transformArticles(result) {
        let res = [];

        _.each(result, (item, key) => {
            if (key === 'contents') {
                res = this._transformContents(item, 'pimcore_data');
            }
        });

        return res;
    }

    /**
   * Retrieve  widget data for Brand Pages
   *
   * @param {Object} result
   *
   * @return {Object}
   */
    transformBrandWidgets(result) {
        let res: any = [];

        _.each(result, (item, key) => {
            if (key === 'contents') {
                res = this._transformWidgets(item, 'pimcore_data');
            }
        });

        return res;
    }

    /**
   * Transform elements.
   *
   * @param {Object<Array>} collection
   * @param {String} elementName
   *
   * @returns {String}
   */
    transformElement(collection, elementName) {
        let content = '';

        if (!_.isObject(collection)) {
            return content;
        }
        // eslint-disable-next-line camelcase
        const { pimcore_data } = collection.contents || {};
        // eslint-disable-next-line camelcase
        if (!pimcore_data) {
            return content;
        }
        // eslint-disable-next-line camelcase
        const { elements } = pimcore_data;
        const element = _.find(elements, { name: elementName });

        if (element === undefined) {
            return content;
        }

        if (element.type === 'wysiwyg') {
            content = element.value.text;
        }

        return content;
    }

    /**
   * Retrieve the page related data such as attributes and articles
   *
   * @param {Object} result
   *
   * @return {Object}
   */
    _transformArticleArray(result) {
        return result;
    }

    /**
   * Get header from page service
   *
   * @param {Object} result
   *
   * @return {String}
   */

    transformHeaderTitle(result) {
        let headerTitle = '';

        if (result.page_type === 'category') {
            headerTitle = _.get(result, 'attributes.cat.cat_category_name',
                _.get(result, 'attributes.tlc.tlc_category_name', ''));
        } else {
            _.each(result.contents.pimcore_data.elements, (element) => {
                if (element.name === 'header_name') {
                    headerTitle = !isFalsy(element.value.text) ? element.value.text : '';
                }
            });
        }

        return headerTitle;
    }

    /**
   * Transform article content block.
   *
   * @param {Object<Array>} collection
   * @param {String} node
   *
   * @returns {Array<Object>}
   */
    _transformContents(collection, node) {
        if (!_.isObject(collection)) {
            return [];
        }

        const result = [];
        const tmpResult = {};
        const data = collection[node];
        const searchKey = 'article_block';

        if (!data) {
            return [];
        }

        const { elements } = data;
        const articleBlock = _.find(elements, { name: searchKey });
        const indices = _.get(articleBlock, 'value.indices', []);
        // eslint-disable-next-line no-unused-vars
        let counter = 0;

        _.each(elements, (item) => {
            const isSeoContent = _.get(item, 'name') === 'seo_content';
            const nameNode = item.name.split(searchKey);

            if (isSeoContent) {
                _.set(tmpResult, '0.title', '');
                _.set(tmpResult, '0.text', _.get(item, 'value.text', ''));
                _.set(tmpResult, '0.position', -1);

                return;
            }


            if (nameNode.length !== 2) {
                // We only need the result to be 2. Example
                // name = 'titlearticle_block1'
                // after split we expect the array to contain [title, 1]
                return;
            }

            const title = nameNode[0];
            const group = nameNode[1];

            if (!(group in tmpResult) && title !== '') {
                tmpResult[group] = {};
            }

            if (title === 'title') {
                const articleId = _.get(_.split(_.get(item, 'name'), 'titlearticle_block'), '[1]', 0);
                tmpResult[group].title = decodeHTML(item.value.text);
                tmpResult[group].position = _.indexOf(indices, articleId);
                // eslint-disable-next-line no-plusplus
                counter++;
            } else if (title === 'body') {
                tmpResult[group].text = decodeHTML(item.value.text);
            }
        });

        // TODO: Find better way to assign the collection of objects to the array
        _.each(tmpResult, (res) => {
            result.push(res);
        });

        return _.orderBy(result, ['position'], ['asc']);
    }

    /**
   * Transform collection base from key.
   *
   * @param {Object<Array>} collection
   * @param {String} key
   *
   * @returns {Array}
   */
    _transform(collection, key) {
        if (!_.isObject(collection)) {
            return [];
        }


        const result = [];
        const obj = {};

        _.each(collection, (item) => {
            if (key instanceof Array) {
                // Build the object element first before outputing
                key.forEach((element) => {
                    if (element in item) {
                        obj[element] = item;
                        key.splice(key.indexOf(element), 1);
                    }
                });
            } else {
                result.push(item);
            }
        });
        if (key instanceof Array) {
            result.push(obj);
        }

        return result;
    }

    /**
   * Transform all widget for content block.
   *
   * @param {Object<Array>} collection
   * @param {String} node
   *
   * @returns {Array<Object>}
   */
    _transformWidgets(collection, node) {
        if (!_.isObject(collection)) {
            return [];
        }

        const tmpResult = {};
        const data = collection[node];

        if (!data) {
            return [];
        }

        const { elements } = data;
        const reqWidgets = [
            'heroshot_content', 'heroshot_style',
            'brandstory_content', 'brandstory_style',
            'banner_content', 'banner_style',
            'valueprop_content', 'valueprop_style',
            'socialmedia_content', 'socialmedia_style',
            'brandlist_content', 'brandlist_style',
            'sellingpoints_content', 'sellingpoints_style'];

        const story: any = {};
        const heroshot: any = {};
        const banner: any = {};
        const valueprops: any = {};
        const sellpoint: any = {};
        const brands: any = {};
        const socialmedia: any= {};

        _.each(elements, (item) => {
            const itemName = _.get(item, 'name');
            if (reqWidgets.indexOf(itemName) !== -1) {
                switch (itemName) {
                    case 'brandstory_content':
                        _.set(story, 'content', _.get(item, 'value.text', ''));
                        break;
                    case 'brandstory_style':
                        _.set(story, 'style', _.get(item, 'value.text', ''));
                        break;
                    case 'heroshot_content':
                        _.set(heroshot, 'content', _.get(item, 'value.text', ''));
                        break;
                    case 'heroshot_style':
                        _.set(heroshot, 'style', _.get(item, 'value.text', ''));
                        break;
                    case 'banner_content':
                        _.set(banner, 'content', _.get(item, 'value.text', ''));
                        break;
                    case 'banner_style':
                        _.set(banner, 'style', _.get(item, 'value.text', ''));
                        break;
                    case 'valueprop_content':
                        _.set(valueprops, 'content', _.get(item, 'value.text', ''));
                        break;
                    case 'valueprop_style':
                        _.set(valueprops, 'style', _.get(item, 'value.text', ''));
                        break;
                    case 'sellingpoints_content':
                        _.set(sellpoint, 'content', _.get(item, 'value.text', ''));
                        break;
                    case 'sellingpoints_style':
                        _.set(sellpoint, 'style', _.get(item, 'value.text', ''));
                        break;
                    case 'brandlist_content':
                        _.set(brands, 'content', _.get(item, 'value.text', ''));
                        break;
                    case 'brandlist_style':
                        _.set(brands, 'style', _.get(item, 'value.text', ''));
                        break;
                    case 'socialmedia_content':
                        _.set(socialmedia, 'content', _.get(item, 'value.text', ''));
                        break;
                    case 'socialmedia_style':
                        _.set(socialmedia, 'style', _.get(item, 'value.text', ''));
                        break;
                    default:
                        break;
                }
            }
        });

        if (typeof heroshot.style !== 'undefined' || typeof heroshot.content !== 'undefined') {
            _.set(tmpResult, 'heroshot', `${heroshot.style} ${heroshot.content}` || '');
        }
        if (typeof story.style !== 'undefined' || typeof story.content !== 'undefined') {
            _.set(tmpResult, 'brandStory', `${story.style} ${story.content}` || '');
        }
        if (typeof sellpoint.style !== 'undefined' || typeof sellpoint.content !== 'undefined') {
            _.set(tmpResult, 'sellingPoints', `${sellpoint.style} ${sellpoint.content}` || '');
        }
        if (typeof valueprops.style !== 'undefined' || typeof valueprops.content !== 'undefined') {
            _.set(tmpResult, 'valueProps', `${valueprops.style} ${valueprops.content}` || '');
        }
        if (typeof banner.style !== 'undefined' || typeof banner.content !== 'undefined') {
            _.set(tmpResult, 'banner', `${banner.style} ${banner.content}` || '');
        }
        if (typeof brands.style !== 'undefined' || typeof brands.content !== 'undefined') {
            _.set(tmpResult, 'brandList', `${brands.style} ${brands.content}` || '');
        }
        if (typeof socialmedia.style !== 'undefined' || typeof socialmedia.content !== 'undefined') {
            _.set(tmpResult, 'socialMedia', `${socialmedia.style} ${socialmedia.content}` || '');
        }

        return tmpResult;
    }
}
