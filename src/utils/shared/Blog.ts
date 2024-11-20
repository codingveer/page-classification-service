import { EXPECTATION_FAILED } from 'http-status-codes';
import _ from 'lodash'
import TIMEOUTS from '../shared/configs/timeouts';
import BlogTransformer from './transformers/BlogTransformer';
import ApiService from './ApiService';
import { template as TEMPLATES, killSwitch as KILLSWITCH, config } from '../shared/configs/services/blog';
import BlogsError from '../shared/errors/classes/api/BlogsError';

export default class Blog extends ApiService {
    transformer: BlogTransformer;
    pageType: string;
    exclude: string[];
    thumbWidth: string;
    thumbHeight: string;
    /**
   * Create Blog instance.
   */
    constructor() {
        super();

        this.baseUrl = config.url;
        this.http = this._getClient(TIMEOUTS.BLOGS);
        this.http.defaults.headers.common['User-Agent'] = 'Nexus-Composite-Service';
        this.transformer = new BlogTransformer();
        this.pageType = '';
        this.exclude = ['first_level_category', 'second_level_category'];
    }

    /**
   * Set custom size for blog posts
   *
   * @param {int} width   Image width
   * @param {int} height  Image height
   */
    setThumbsize(width, height) {
        this.thumbWidth = width;
        this.thumbHeight = height;

        return this;
    }

    /**
   * Get thumbsize
   *
   * @return {object}
   */
    getThumbsize() {
        return {
            width: this.thumbWidth,
            height: this.thumbHeight,
        };
    }

    /**
   * Return Blog Posts
   * @param numberOfPosts
   * @param tags
   * @returns {Promise<*>}
   */

    getPosts(numberOfPosts = -1, tags = []) {

        let counter = 0;
        const options = [];
        const { width = 380, height = 180 } = this.getThumbsize();
        const tagList = [width, height];

        if (Array.isArray(tags)) {
            tags.forEach((tag) => {
                options.push(`tags[${counter}]=${this._get(tag, 'id')}`);
                tagList.push(this._get(tag, 'tag'));
                counter += 1;
            });
        }

        const fn = () => new Promise((resolve, reject) => {
            const url = `${this.baseUrl}/wp/v2/posts?per_page=${numberOfPosts}&${options.join('&')}`;
            this.http.get(url)
                .then(posts => resolve(
                    this.transformer
                        .setThumbsize(width, height)
                        .getPostsTransformer(posts.data, this.pageType),
                ))
                .catch(error => reject(
                    new BlogsError(
                        error.code || EXPECTATION_FAILED,
                        error.message || 'Unable to process the request.',
                        {},
                        { url, options },
                    ),
                ));
        });
        return fn()

    }

    /**
   * Return Blog Posts
   * @param pageType
   * @returns {Array}
   */
    setTemplate(pageType = '') {
        const defaultTemplate = this._get(TEMPLATES, 'default', []);

        return this._get(TEMPLATES, pageType.replace(/[-_](.)/g, (_, char) => char.toUpperCase()), defaultTemplate);
    }

    /**
   * Return Extracted Templates
   * @param templates
   * @returns {String}
   */
    extractTemplate(templates = []) {
        const extractedTemplate = [];
        templates.forEach((template) => {
            const item = template.indexOf(this.exclude) === -1 ? template.split('_') : [template];
            extractedTemplate.push(item);
        });

        return extractedTemplate;
    }


    /**
   * Return Generated Tags from Templates
   * @param context
   * @returns {List}
   */
    createWordPressTags(templates = [], context = {}) {
        const tags = [];
        templates.forEach((template) => {
            tags.push(this.tagItem(template, context));
        });

        return tags;
    }

    /**
   * Return Extracted Templates
   * @param template
   * @param context
   * @returns {String}
   */
    tagItem(template = [], context = {}) {
        const items = [];
        template.forEach((pageType) => {
            items.push(this._get(context, pageType));
        });

        return items.join('-');
    }

    /**
   * Return Slug Collection
   * @param {Array} tags
   * @returns {Promise<*>}
   */
    getTagsIds(tags = []) {
        const tagList = tags.join(',');

        const fn = () => new Promise((resolve, reject) => {
            const url = `${this.baseUrl}/wp/v2/tags?slug=${tagList}`;
            this.http.get(url)
                .then((posts) => {
                    resolve(this.transformer.getSlugCollection(posts.data, tags));
                })
                .catch(error => reject(
                    new BlogsError(
                        error.code || EXPECTATION_FAILED,
                        error.message || 'Unable to process the request.',
                        {},
                        { url },
                    ),
                ));
        });
        return fn()
    }

    /**
   * Return Posts Collection Related to Selected Tags
   * @param {Array} tags
   * @param limit
   * @param pageType
   * @returns {Promise<*>}
   */
    async getPostViaTags(tags: object = [], pageType = '', limit = 3) {
        const key = pageType.toUpperCase();
        const isEnabled = this._get(KILLSWITCH, key, false);

        if (!isEnabled) {
            return [];
        }

        const fn = () => {
            return new Promise((resolve) => {
                let postCollection: unknown | unknown[] = [];
                const template = this.setTemplate(pageType);
                const templateCollection = this.extractTemplate(template);
                const wordPressTags = this.createWordPressTags(templateCollection, tags);
                let tagCollection: unknown | unknown[] = [];
                let posts = [];

                const processTagsAndPosts = async () => {
                    try {
                        if (_.indexOf(this.exclude, pageType) === -1) {
                            tagCollection = await this.getTagsIds(wordPressTags);
                        } else {
                            const categoryTags = this.transformer.categoryTags(wordPressTags);
                            tagCollection = await this.getTagsIds(categoryTags);
                        }

                        this.pageType = pageType;

                        if ((tagCollection as unknown[]).length !== 0) {
                            postCollection = await this.getPosts(limit, (tagCollection as unknown[]));
                        }

                        posts = this.transformer.mapTagAttributesToPosts(
                            postCollection as unknown[],
                            tagCollection,
                            wordPressTags
                        );
                    } finally {
                        resolve(this.transformer.sortByTemplateIndex(posts));
                    }
                };

                processTagsAndPosts();
            });
        };

        return fn()

    }

    _get(object, path, defaultValue?) {
        const keys = path.split('.');
        let result = object;

        for (const key of keys) {
            if (result && typeof result === 'object' && key in result) {
                result = result[key];
            } else {
                return defaultValue;
            }
        }

        return result !== undefined ? result : defaultValue;
    }
}
