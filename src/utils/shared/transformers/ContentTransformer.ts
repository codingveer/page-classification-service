import _ from 'lodash';
import { decodeHTML } from 'entities';
import { stripTags } from '../core/helpers';

type ContentData = {
    featuredBrands: object,
    featuredMakes: object,
    featuredParts: object
}
export default class BrandTransformer {
    /**
   * Transform contents response for home page.
   *
   *
   * @returns {Object}
   */
    forHome(contents: ContentData) {
        if (!_.isObject(contents)) {
            return {};
        }

        const { featuredBrands, featuredMakes, featuredParts } = contents;

        return {
            featuredBrands: this._transformFeatured(featuredBrands),
            featuredMakes: this._transformFeatured(featuredMakes),
            featuredParts: this._transformFeatured(featuredParts),
        };
    }

    /**
   * Transform promotional banners response.
   *
   * @param {Array<Object>} banners
   *
   * @returns {Array}
   */
    banners(banners) {
        if (!_.isArray(banners)) {
            return [];
        }

        const result = [];

        _.each(banners, (banner) => {
            result.push(this._banner(banner));
        });

        return result;
    }

    /**
   * Transform featured items.
   *
   * @param {Object} items
   *
   * @returns {Array<Object>}
   */
    _transformFeatured(items) {
        const result = [];

        _.each(items.values, (item) => {
            const { text } = item;
            result.push({ text });
        });

        return result;
    }

    /**
   * Transform a single banner.
   *
   * @param {Object} banner
   *
   * @returns {Object}
   */
    _banner(banner) {
        const { keyword, priority } = banner;

        return {
            text: banner.promo_banner,
            image: banner.promo_banner_image,
            keyword,
            priority,
        };
    }

    /**
   * Transform article content block.
   *
   * @param {Object} data
   *
   * @returns {Array<Object>}
   */
    transformArticles(data) {
        const result = [];
        const tmpResult = {};
        const searchKey = 'article_block';

        if (!data) {
            return [];
        }

        const { elements } = data;
        const articleBlock = _.find(elements, { name: searchKey });
        const indicesRaw = _.get(articleBlock, 'value.indices', []);
        const indices = _.map(indicesRaw, a => _.parseInt(a));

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
                tmpResult[group].position = _.indexOf(indices, _.parseInt(articleId || ''));
            } else if (title === 'body') {
                tmpResult[group].text = decodeHTML(item.value.text);
            }
        });

        _.each(tmpResult, res => result.push(res));


        const formatted = _.uniqBy(result, e => e.title && e.text);

        return _.orderBy(formatted, ['position'], ['asc']);
    }

    transformSummary(articles) {
        const elements = _.get(articles, 'elements', undefined);
        let content = '';

        if (!elements) {
            return content;
        }

        const element = _.find(elements, { name: 'summary' });

        if (!element) {
            return content;
        }

        if (element.type === 'wysiwyg') {
            content = element.value.text;
        }

        return stripTags(content);
    }

    transformBrandWidgets(data) {
        if (!data) {
            return [];
        }

        const tmpResult = {};
        const { elements } = data;
        const reqWidgets = [
            'heroshot_content', 'heroshot_style',
            'brandstory_content', 'brandstory_style',
            'banner_content', 'banner_style',
            'valueprop_content', 'valueprop_style',
            'socialmedia_content', 'socialmedia_style',
            'brandlist_content', 'brandlist_style',
            'sellingpoints_content', 'sellingpoints_style'];

        const story: { style?, content?} = {};
        const heroshot: { style?, content?} = {};
        const banner: { style?, content?} = {};
        const valueprops: { style?, content?} = {};
        const sellpoint: { style?, content?} = {};
        const brands: { style?, content?} = {};
        const socialmedia: { style?, content?} = {};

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

        return _.keys(tmpResult).length ? tmpResult : [];
    }
}
