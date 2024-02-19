import {
    concat, get, set, replace,
  } from 'lodash';
  import { EXPECTATION_FAILED } from 'http-status-codes';
  import { plural } from 'pluralize';
  import ApiService from './ApiService';
  import TIMEOUTS from '../configs/timeouts';
  import { urls, cache } from '../configs/services';
  import MetaTransformer from '../transformers/MetaTransformer';
  import CacheInstance from '../core/Cache';
  import { MetaError } from '../errors/classes/api';
  
  export default class Meta extends ApiService {
    /**
     * Create service instance.
     */
    constructor() {
      super();
  
      this.transformer = new MetaTransformer();
      this.cache = CacheInstance;
    }
  
    /**
     * Get Meta.
     *
     * @param {String} page
     * @param {Object} params
     *
     * @returns {Object<Promise>}
     */
    getByPage(page, params, content) {
      const fn = () => new Promise((resolve, reject) => {
        const url = `${this.baseUrl}${urls.METAS}${page}`;
        const body = { site: this.getDomain(), data: params };
        const options = {
          headers: this.headers,
          timeout: TIMEOUTS.SEO_NEXUS,
        };
        let newMeta = {};
        this.http.post(url, body, options)
          .then((response) => {
            const { data } = response.data;
            newMeta = data;
            if (content && content.title) {
              newMeta.tags.title = content.title;
            }
            resolve(this.transformer.collection(newMeta));
          })
          .catch(error => reject(
            new MetaError(
              error.code || EXPECTATION_FAILED,
              error.message || 'Unable to process the request.',
              {},
              {
                url, body, options,
              },
            ),
          ));
      });
  
      const key = this._getByPageCacheKey(page, params);
  
      return this.cache.remember(key, cache.GET_META, fn);
    }
  
    /**
     * getByPage method cache key.
     *
     * @param {String} page
     * @param {Object} params
     *
     * @returns {String}
     */
    _getByPageCacheKey(page, params) {
      return `get_meta_by_page_${page}_${this.cache.generateKey(JSON.stringify(params))}`;
    }
  
  
    concatHome(collection = []) {
      const home = [
        {
          properties: [
            {
              key: 'property',
              value: 'og:url',
            },
            {
              key: 'content',
              value: 'https://www.carparts.com/',
            },
          ],
        },
        {
          properties: [
            {
              key: 'property',
              value: 'og:type',
            },
            {
              key: 'content',
              value: 'website',
            },
          ],
        },
        {
          properties: [
            {
              key: 'property',
              value: 'og:title',
            },
            {
              key: 'content',
              value: 'CarParts.com - Right Parts. Right Now.',
            },
          ],
        },
        {
          properties: [
            {
              key: 'property',
              value: 'og:description',
            },
            {
              key: 'content',
              value: 'Get the right auto parts, right now at CarParts.com.',
            },
          ],
        },
        {
          properties: [
            {
              key: 'property',
              value: 'og:image',
            },
            {
              key: 'content',
              value: 'https://cld.partsimg.com/image/upload/v1605665602/carparts/misc/share/og-image.png',
            },
          ],
        },
      ];
  
  
      set(collection, 'tags', concat(collection.tags, home));
  
      return collection;
    }
  
    noIndexNoFollow() {
      const metaRobot = {
        properties: [
          {
            key: 'name',
            value: 'robots',
          },
          {
            key: 'content',
            value: 'noindex, nofollow, nosnippet, noarchive',
          },
        ],
      };
  
      return metaRobot;
    }
  
    /**
     * Get transformed meta title
     *
     * @param { String } metaTitle
     * @param { Object } page
     * @param { String } lowestPrice
     *
     * @returns { String }
     */
    transformTitle(metaTitle = '', page = {}, lowestPrice = '', currency = '$') {
      const partName = get(page, 'attributes.part.part_name', '');
      let formattedTitle = metaTitle;
  
      if (lowestPrice !== 0) {
        formattedTitle = replace(metaTitle, '{price}', Math.round(lowestPrice));
      } else {
        formattedTitle = replace(metaTitle, `from ${currency}{price} `, '');
      }
  
      formattedTitle = replace(formattedTitle, partName, plural(partName));
      formattedTitle = replace(formattedTitle, 'Car Car', 'Car');
  
      return formattedTitle;
    }
  }
  