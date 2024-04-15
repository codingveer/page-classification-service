import _ from 'lodash';
import { EXPECTATION_FAILED } from 'http-status-codes';
import CacheInstance from '../shared/core/Cache';
import TIMEOUTS from '../shared/configs/timeouts';
import BlogTransformer from './transformers/BlogTransformer';
import { cache } from '../shared/configs/services';
import ApiService from './ApiService';
import { template as TEMPLATES, killSwitch as KILLSWITCH, config } from '../shared/configs/services/blog';
import BlogsError  from '../shared/errors/classes/api/BlogsError';


export default class Blog extends ApiService {
  transformer: BlogTransformer;
  pageType: string;
  cache:any;
  exclude: string[];
  thumbWidth: any;
  thumbHeight: any;
  /**
   * Create Blog instance.
   */
  constructor() {
    super();

    this.baseUrl = config.url;
    this.http = this._getClient(TIMEOUTS.BLOGS);
    this.http.defaults.headers.common['User-Agent'] = 'Nexus-Composite-Service';
    this.transformer = new BlogTransformer();
    this.cache = CacheInstance;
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
    const self = this;
    let counter = 0;
    const options = [];
    const { width = 380, height = 180 } = this.getThumbsize();
    const tagList = [width, height];

    if (_.isArray(tags)) {
      _.each(tags, (tag) => {
        options.push(`tags[${counter}]=${_.get(tag, 'id')}`);
        tagList.push(_.get(tag, 'tag'));
        counter += 1;
      });
    }

    const suffix = _.join(tagList, '_');
    const fn = () => new Promise((resolve, reject) => {
      const url = `${this.baseUrl}/wp/v2/posts?per_page=${numberOfPosts}&${_.join(options, '&')}`;
      this.http.get(url)
        .then(posts => resolve(
          this.transformer
            .setThumbsize(width, height)
            .getPostsTransformer(posts.data, self.pageType),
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

    return this.cache.remember(`get_posts_${numberOfPosts}_${this.cache.generateKey(suffix)}`, cache.GET_POSTS, fn);
  }

  /**
   * Return Blog Posts
   * @param pageType
   * @returns {Array}
   */
  setTemplate(pageType = '') {
    const defaultTemplate = _.get(TEMPLATES, 'default', []);

    return _.get(TEMPLATES, _.camelCase(pageType), defaultTemplate);
  }

  /**
   * Return Extracted Templates
   * @param templates
   * @returns {String}
   */
  extractTemplate(templates = []) {
    const extractedTemplate = [];
    _.each(templates, (template) => {
      const item = _.indexOf(this.exclude, template) === -1 ? _.split(template, '_') : [template];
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
    _.each(templates, (template) => {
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
    _.each(template, (pageType) => {
      items.push(_.get(context, pageType));
    });

    return _.join(items, '-');
  }

  /**
   * Return Slug Collection
   * @param {Array} tags
   * @returns {Promise<*>}
   */
  getTagsIds(tags = []) {
    const tagList = _.join(tags, ',');
    const suffix = _.join(tags, '_');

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

    return this.cache.remember(`get_tags_${this.cache.generateKey(suffix)}`, cache.GET_POSTS, fn);
  }

  /**
   * Return Posts Collection Related to Selected Tags
   * @param {Array} tags
   * @param limit
   * @param pageType
   * @returns {Promise<*>}
   */
  async getPostViaTags(tags:object = [], pageType = '', limit = 3) {
    const key = _.toUpper(pageType);
    const isEnabled = _.get(KILLSWITCH, key, false);

    if (!isEnabled) {
      return [];
    }

    const self = this;

    const fn = () => new Promise(async (resolve) => {
      let postCollection = [];
      const template = self.setTemplate(pageType);
      const templateCollection = self.extractTemplate(template);
      const wordPressTags = self.createWordPressTags(templateCollection, tags);
      let tagCollection = [];
      let posts = [];

      try {
        if (_.indexOf(this.exclude, pageType) === -1) {
          tagCollection = await self.getTagsIds(wordPressTags);
        } else {
          const categoryTags = this.transformer.categoryTags(wordPressTags);
          tagCollection = await self.getTagsIds(categoryTags);
        }

        self.pageType = pageType;

        if (!_.isEmpty(tagCollection)) postCollection = await self.getPosts(limit, tagCollection);

        posts = self.transformer.mapTagAttributesToPosts(
          postCollection,
          tagCollection,
          wordPressTags,
        );
      } finally {
        /* Sort  */
        resolve(self.transformer.sortByTemplateIndex(posts));
      }
    });

    const suffix = _.join(Object.entries(tags).map(a => a.join('_')), '_');

    return this.cache.remember(`get_posts_via_tags_${limit}_${this.cache.generateKey(suffix)}`, cache.GET_POSTS, fn);
  }
}
