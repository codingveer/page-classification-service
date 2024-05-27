import { URL } from 'url';
import {
    each, get, shuffle, filter, set, size, take, uniqBy,
} from 'lodash';
import { turnto } from '../configs/services/index';

export default class CustomerReviewTransformer {
    /**
   * Transform review JSON structure
   *
   * @param {Object} data
   * @param {String} pageType
   *
   * @returns {Object}
   */
    transformData(reviews, pageType = undefined, productList, shuffled = true) {
        const limit = pageType ? turnto.DISPLAY_LIMIT[pageType.toUpperCase()] : undefined;
        let transformed = [];

        each(reviews, (review) => {
            const src = get(review, 'syndication.sourceName', '').toLowerCase();

            if (src === '' || turnto.SOURCE.indexOf(src) > -1) {
                let link = get(review, 'catalogItems.0.url', '');
                link = new URL(link).pathname;

                let reviewerName = get(review, 'user.firstName', '') || '';
                const lastName = get(review, 'user.lastName', '') || '';
                const lastNameInitial = `${lastName.charAt(0)}${lastName && '.'}`;
                reviewerName += ` ${lastNameInitial}`;

                let dateCreated = get(review, 'dateCreated', '');
                dateCreated = this.transformDate(dateCreated);

                let purchaseDate = get(review, 'purchaseDate', '');
                purchaseDate = this.transformDate(purchaseDate) || dateCreated;

                let dimensions = get(review, 'dimensions', []);
                dimensions = this.transformDim(dimensions);

                const reviewTitle = get(review, 'title', '');

                const productId = get(review, 'catalogItems[0].sku', false);
                const product = filter(productList.items, { id: productId });

                const autoSkuTitle = get(product, '[0].skuTitle', reviewTitle);
                const brand = get(product, '[0].brand', '');

                const image = get(product, '[0].productImageUrl', '');
                const price = get(product, '[0].pricing.regularPrice', '');
                const numberOfReviews = reviews.length;

                transformed.push({
                    productId,
                    link,
                    rating: get(review, 'rating', ''),
                    reviewTitle: get(review, 'title', ''),
                    reviewText: get(review, 'text', ''),
                    reviewerName: reviewerName.trim(),
                    purchaserTags: get(review, 'tags', []),
                    purchaseDate,
                    ratingsFor: dimensions,
                    productTitle: get(review, 'catalogItems.0.title', ''),
                    productAutoTitle: `${brand} ${autoSkuTitle}`,
                    hasVehicle: false,
                    image,
                    price,
                    numberOfReviews,
                });
            }
        });

        if (limit && shuffled) {
            transformed = shuffle(transformed).splice(0, limit);
        } else {
            transformed = transformed.splice(0, limit);
        }


        return transformed;
    }

    /**
   * Sort reviews by review date
   *
   * @param {Array} reviews
   *
   * @returns {Array}
   */
    sortByReviewDate(reviews) {
        return reviews.sort((a, b) => {
            const d1 = Date.parse(a.reviewDate) || null;
            const d2 = Date.parse(b.reviewDate) || null;

            if (d1 === null) {
                return 1;
            }

            if (d2 === null) {
                return -1;
            }

            return d2 - d1;
        });
    }

    /**
   * Transform dimensions
   *
   * @param {Array} dimensions
   *
   * @returns {Array}
   */
    transformDim(dimensions) {
        const transformed = [];

        each(dimensions, (el) => {
            if (el.dimensionId > 5) {
                return false;
            }

            const label = el.dimensionLabel;
            const { value } = el;

            return transformed.push({ label, value });
        });

        return transformed;
    }

    /**
   * Transform dates to "M j, Y" format (e.g.: Dec 2, 2019)
   *
   * @param {String} strDate
   *
   * @returns {String}
   */
    transformDate(strDate) {
        if (strDate === null) {
            return '';
        }

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const substr = strDate.substr(0, 10).split('-');
        const y = substr[0];
        const m = months[parseInt(substr[1], 10) - 1];
        const d = substr[2];

        return `${m} ${d}, ${y}`;
    }

    /**
   * Use Auto Sku title
   *
   * @param {Object} collection
   * @param {Object} vehicle
   *
   * @returns {String}
   */
    transformVehicleTitle(collection = [], vehicle = [], limit = 6) {
        const reviews = take(uniqBy(collection, 'link'), limit);
        const final = [];
        if (!size(vehicle)) {
            each(reviews, (item) => {
                const title = get(item, 'productAutoTitle');
                if (title) {
                    set(item, 'productTitle', title);
                    set(item, 'hasVehicle', true);
                    final.push(item);
                }
            });

            return final;
        }

        return reviews;
    }
}
