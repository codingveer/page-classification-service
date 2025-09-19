import { _ } from 'lodash';
import { BaseTransformer } from '../base/BaseTransformer';
import { IUrlTransformer } from '../interfaces/ITransformer';

/**
 * Specialized transformer for URL and link-related SEO transformations
 */
export class SeoUrlTransformer extends BaseTransformer implements IUrlTransformer {

    /**
     * Transform URL-related data
     */
    transform(input: any): any {
        if (input.breadcrumbs) {
            return this.transformBreadcrumbs(input.breadcrumbs);
        }
        if (input.metaInfo) {
            return this.transformPagination(input.metaInfo);
        }
        return input;
    }

    /**
     * Returns the list of breadcrumb for the said page
     */
    transformBreadcrumbs(breadcrumbs: any[]): any[] {
        const res = [];

        _.each(breadcrumbs, (breadcrumb) => {
            res.push({
                name: breadcrumb.text,
                link: breadcrumb.url,
            });
        });

        return res;
    }

    /**
     * Transform object into pagination
     */
    transformPagination(metaInfo: any): any {
        return {
            numberOfPages: metaInfo['Number of Pages'],
            currentPage: metaInfo['Page Number'],
            productsPerPage: metaInfo['Number of Records per Page'],
        };
    }

    /**
     * Transform shop by models with link filtering
     */
    transformShopByModels(shopByModels: any[], featuredModels: any[]): any[] {
        const data = _.clone(shopByModels);

        _.each(featuredModels, (item) => {
            const link = _.get(item, 'link', false);
            if (link) {
                const result = _.filter(data, { link });
                if (link === _.get(result, '[0].link')) {
                    _.remove(data, { link });
                }
            }
        });

        return data;
    }
}