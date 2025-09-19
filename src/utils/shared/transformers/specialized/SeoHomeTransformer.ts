import { _, get, each } from 'lodash';
import { BaseTransformer } from '../base/BaseTransformer';
import { IHomeTransformer } from '../interfaces/ITransformer';
import { seoEncode } from '../../core/helpers';
import Image from '../../core/Image';
import ArticleTransformer from '../ArticleTransformer';

/**
 * Specialized transformer for home page static data SEO transformations
 */
export class SeoHomeTransformer extends BaseTransformer implements IHomeTransformer {
    private articleTransformer: ArticleTransformer;

    constructor() {
        super();
        this.articleTransformer = new ArticleTransformer();
    }

    /**
     * Transform home page data
     */
    transform(input: any): any {
        return this.transformHomeStaticData(input, this.getDomain());
    }

    /**
     * Transform home page static data including makes, parts, brands, etc.
     */
    transformHomeStaticData(results: any, domain: string): any {
        if (!_.isObject(results)) {
            return {};
        }

        const makesSet = [];
        const partsSet = [];
        const brandsSet = [];
        const popularSearchesSet = [];
        const whyChooseSet = [];
        const customersSayingSet = [];

        // Transform Makes
        _.forEach(results.makes, (makeItem) => {
            makesSet.push({
                text: makeItem,
                image: Image.url(makeItem, domain),
                link: `/${seoEncode(makeItem)}`,
            });
        });

        // Transform Parts
        _.forEach(results.parts, (partItem) => {
            partsSet.push({
                text: partItem,
                image: Image.url(partItem, domain),
                link: `/${seoEncode(partItem)}`,
            });
        });

        // Transform Brands
        _.forEach(results.brands, (brandItem) => {
            brandsSet.push({
                text: brandItem,
                image: Image.url(brandItem, domain),
                link: `/${seoEncode(brandItem)}`,
            });
        });

        // Transform Popular Searches
        _.forEach(results.popularSearches, (popularSearchItem) => {
            popularSearchesSet.push({
                text: popularSearchItem[0],
                link: popularSearchItem[1],
            });
        });

        // Transform Why Choose section
        _.forEach(results.whyChoose, (item) => {
            whyChooseSet.push({
                title: _.get(item, 'title.data', ''),
                image: _.get(item, 'imgWhychoose.data', ''),
                description: _.get(item, 'description.data', ''),
            });
        });

        // Transform Customers Saying section
        _.forEach(results.customersSaying, (item) => {
            let date: Date | string = new Date(_.split(_.get(item, 'ratingSourceDate.data.date', ''), ' ')[0]);
            const dateArr = _.split(date, ' ');
            date = `${dateArr[1]} ${dateArr[2]}, ${dateArr[3]}`;

            customersSayingSet.push({
                rating: _.get(item, 'rating.data', ''),
                description: _.get(item, 'ratingDescription.data', ''),
                user: _.get(item, 'ratingUser.data', ''),
                source: _.get(item, 'ratingSource.data', ''),
                date,
                image: _.get(item, 'imgCustomersSaying.data', ''),
                overallSatisfaction: _.get(item, 'overallSatisfaction.data', ''),
                seeAllRatings: _.get(item, 'seeAllRatings.data', ''),
            });
        });

        return {
            shopByPopularParts: partsSet,
            shopByTopBrands: brandsSet,
            featuredMakes: makesSet,
            categoryOrders: results.categories,
            popularSearches: popularSearchesSet,
            whyChoose: whyChooseSet,
            customersSaying: customersSayingSet,
        };
    }

    /**
     * Get featured models for display
     */
    getFeaturedModels(pageType: any, topMakeModels: any[] = [], part: any = null): any[] {
        const result = [];
        const cloudinaryFallback = 'https://cld.partsimg.com/image';
        const defaultImage = `${process.env.CP_BASE_IMAGE_URL || cloudinaryFallback}/upload/c_pad,w_400,h_220,b_white,e_colorize:0,co_rgb:282832,f_auto,q_auto,dpr_auto/l_v1:carparts:banners:hs-background_new,c_fill,w_400,h_220,e_colorize:0,co_rgb:282832,g_west,x_0,f_auto,q_auto,dpr_auto/l_v1:carparts:images:sg2,h_220/carparts/banners/seo/1`;
        let ctr = 1;
        const maxResult = 8;
        const makeModelsWithImages = _.filter(topMakeModels, { image: true });

        each(makeModelsWithImages, (MakeModels) => {
            const partname = (part) ? seoEncode(part) : null;
            const make = get(MakeModels, 'make', '');
            const model = get(MakeModels, 'model', '');
            const hasImage = get(MakeModels, 'image', false);

            const urlData = [partname, seoEncode(make), seoEncode(model)];
            const url = `${_.join(_.filter(urlData, row => row !== null), '/')}`;
            const title = part ? `${make} ${model} ${part}` : `${make} ${model} Parts`;
            const alt = part ? `${make} ${model}` : `${make} ${model}`;
            const text = part ? title : `${title} Parts`;
            const image = this.articleTransformer._getCloudinaryImage(pageType, MakeModels);
            const link = `/${url}`.toLowerCase();

            const data = {
                hasImage,
                title,
                text,
                alt,
                link,
                image,
                defaultImage,
            };

            if (ctr <= maxResult) {
                result.push(data);
            }

            ctr += 1;
        });

        return result;
    }
}