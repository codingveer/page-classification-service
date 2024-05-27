import _, { each } from 'lodash';
import { randomization } from '../configs/services/blog';
import Cloudinary from '../core/library/image/Cloudinary';

class BlogTransformer {
    thumbWidth: number;
    thumbHeight: number;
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
   * Get Posts Transformer
   * @param posts
   * @returns {Array}
   */
    getPostsTransformer(posts, pageType) {
        const data = [];
        const { width, height } = this.getThumbsize();

        each(posts, (item) => {
            const blogExcerpt = item.content.rendered;
            const blog = this.wordLimiter(
                _.replace(this.randomLead(pageType, blogExcerpt), /(<([^>]+)>)/ig, ''),
                50,
            );

            const imageFormatted = this._transformImage(item.featured_image_src);

            data.push({
                title: item.title.rendered,
                link: item.link,
                content: blog,
                imageSrc: Cloudinary.remote(imageFormatted, width, height),
                tags: item.tags,
                date: this.dateFormat(item.date),
            });
        });

        return data;
    }

    /**
   * Get Slug Transformer
   * @param tags
   * @returns {Array}
   */
    getSlugCollection(tags = [], rawTags) {
        const ids = [];
        _.each(tags, (item) => {
            if (_.get(item, 'id')) {
                ids.push({
                    id: _.get(item, 'id'),
                    tag: _.get(item, 'slug'),
                    type: _.findKey(rawTags, _.partial(_.isEqual, _.get(item, 'slug'))),
                });
            }
        });

        return ids;
    }

    /**
   * sortByTemplateIndex
   * @param articles
   * @returns {Array}
   */
    sortByTemplateIndex(articles = []) {
        return _.orderBy(articles, ['mappedTags.order', 'date'], ['asc', 'desc']);
    }

    /**
   * mapTagAttributesToPosts
   * @param articles
   * @param tagCollection
   * @param rawTags
   * @returns {Array}
   */
    mapTagAttributesToPosts(articles = [], tagCollection, rawTags) {
        return _.reduce(articles, (result, value) => {
            const tags = _.get(value, 'tags');
            const mappedTags = this.mappedTags(tags, tagCollection);
            const uniqueTag = this.getTopMostTag(mappedTags, rawTags);

            _.set(value, 'tags', mappedTags);
            _.set(value, 'mappedTags', uniqueTag);
            result.push(value);

            return result;
        }, []);
    }

    /**
   * mappedTags
   * @param tags
   * @param tagCollection
   * @returns {Array}
   */
    mappedTags(tags = [], tagCollection = []) {
        const mappedTags = [];

        _.each(tags, (tag) => {
            const search = _.find(tagCollection, { id: tag });
            const slug = _.get(search, 'tag', '');
            if (!_.isEmpty(search)) {
                mappedTags.push(slug);
            }
        });

        return mappedTags;
    }

    /**
   * getTopMostTag
   * @param mappedTags
   * @param rawTags
   * @returns {{tag: *, order: *}}
   */
    getTopMostTag(mappedTags = [], rawTags = []) {
        let topMostTag = '';
        let position = 0;

        // eslint-disable-next-line consistent-return
        _.each(rawTags, (index) => {
            const cursor = _.indexOf(mappedTags, index);

            if (cursor > -1) {
                topMostTag = index;
                position = _.indexOf(rawTags, index);

                return false;
            }
        });

        return {
            tag: topMostTag,
            order: position,
        };
    }

    /**
   * randomLead
   * @param pageType
   * @param body
   * @returns {String}
   */
    randomLead(pageType, body) {
        const page = _.isEmpty(pageType) ? 'default' : pageType;
        const template = _.get(randomization, _.camelCase(page), 1);
        const splitBody = _.split(_.replace(body, '</p>'), '<p>');
        const key = `[${template}]`;

        return _.get(splitBody, key);
    }

    /**
   * dateFormat
   * @param inputDate
   * @returns {String}
   */
    dateFormat(inputDate) {
        const month = [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December',
        ];
        const date = new Date(inputDate);

        const d = `${(date.getDate() > 9) ? date.getDate() : (`0${date.getDate()}`)}`;
        const y = `${date.getFullYear()}`;

        return `${month[date.getMonth()]} ${d}, ${y}`;
    }

    /**
   * wordLimiter
   * @param body
   * @param limit
   * @returns {String}
   */
    wordLimiter(body, limit) {
        const lead = body.split(' ').slice(0, limit).join(' ');

        return `${lead}`;
    }

    /**
   * categoryTags
   * @param tags
   * @returns {[]}
   */
    categoryTags(tags = []) {
        const categoryTags = [];
        const collection = [
            {
                pattern: / & /,
                replace: '-and-',
            },
            {
                pattern: / /,
                replace: '-',
            },
        ];

        /* Split and push each items from string
    * @description: This will get related tags from categories.
    * ex: /tire-and-wheel-care
    * output: [ tire, wheel, care]
    *
    *
    * */
        _.each(tags, (tag) => {
            const formatted = _.replace(tag, / &/, '');
            const arrFormatted = _.split(formatted, ' ');
            _.each(arrFormatted, (item) => {
                categoryTags.push(_.toLower(item));
            });
        });

        /* Push Each items and encode
    *
    * ex: /tire-and-wheel-care
    * output: [tools-and-garage, tire-and-wheel-care]
    *
    *
    *  */
        _.each(tags, (tag) => {
            const formattedTags = this.encodeMany(tag, collection);
            categoryTags.push(formattedTags);
        });

        /* Combined Result
    *
    * ex: /tire-and-wheel-care
    * output: [tire, wheel, care, tools-and-garage, tire-and-wheel-care]
    *
    *
    * */
        return categoryTags;
    }

    /**
   * encode
   * @param text
   * @param pattern
   * @param sub
   * @returns {string}
   */
    encode(text = '', pattern = '', sub = '') {
        const expression = new RegExp(pattern, 'g');
        if (expression.test(text)) {
            return _.replace(_.toLower(text), expression, sub);
        }

        return text;
    }

    /**
   * encodeMany
   * @param text
   * @param patterns
   * @returns {string}
   */
    encodeMany(text, patterns) {
        let formatted = text;
        _.each(patterns, (item) => {
            formatted = this.encode(formatted, item.pattern, item.replace);
        });

        return formatted;
    }

    /**
   * _transformImage
   * @param imagePath
   * @returns {string}
   */
    _transformImage(imagePath = '') {
        const imagePathFormatted = _.replace(imagePath, '/blog', '');
        const baseUrl = process.env.BASE_URL ? `${process.env.BASE_URL}/blog` : 'https://www.carparts.com/blog';
        let imagePathObject = imagePath !== '' ? new URL(imagePath) : { origin: '' };
        const origin = _.get(imagePathObject, 'origin', '');
        const formatted = _.replace(imagePathFormatted, origin, baseUrl);
        imagePathObject = null;

        return formatted;
    }
}

export default BlogTransformer;
