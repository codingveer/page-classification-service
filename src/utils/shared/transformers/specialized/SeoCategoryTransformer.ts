import { _ } from 'lodash';
import { BaseTransformer } from '../base/BaseTransformer';
import { ICategoryTransformer } from '../interfaces/ITransformer';

/**
 * Specialized transformer for category-related SEO transformations
 */
export class SeoCategoryTransformer extends BaseTransformer implements ICategoryTransformer {

    /**
     * Transform categories and products data
     */
    transform(input: any): any {
        return this.transformCategoryProducts(input, this.getDomain());
    }

    /**
     * Transform into Categories and Products node based from the collection parameter
     */
    transformCategoryProducts(collection: any, domain?: string): any {
        if (!_.isObject(collection)) {
            return {};
        }

        const subCategories = this.transformCategories(collection.getCategories);
        const products = this._transformProducts(collection.getProducts, domain);

        return {
            subCategories,
            products,
        };
    }

    /**
     * Transform record into expected categories object output
     */
    transformCategories(collection: any[]): any[] {
        const categories = [];

        _.each(collection, (category) => {
            categories.push({
                name: category.name,
                link: category.link,
            });
        });

        return categories;
    }

    /**
     * Retrieve the Categories and Products list
     */
    categoryProducts(results: any): any {
        return this.transformCategoryProducts(results);
    }

    /**
     * Get categories (passthrough)
     */
    getCategories(results: any): any {
        return results;
    }

    /**
     * Transform record into expected products object output
     */
    private _transformProducts(collection: any, domain?: string): any {
        const products: any = {} as any;

        if (!collection?.value) {
            return products;
        }

        // Transform product items, refinements, and pagination
        products.items = this._transformItems(
            collection.value.records,
            collection.value.miscAttributes,
            domain || this.getDomain(),
        );
        products.resultCount = collection.value.MetaInfo['Total Number of Matching Records'];
        products.pagination = this._transformPagination(collection.value.MetaInfo);
        products.sortBy = 'Best Match';

        return products;
    }

    /**
     * Transform product items (delegated to product transformer)
     */
    private _transformItems(items: any[], attributes: any, domain: string): any[] {
        // This would typically be delegated to a ProductTransformer
        // For now, maintaining the original logic
        const itemList = [];

        _.each(items, (itemValue) => {
            itemList.push({
                id: _.get(itemValue, 'id', ''),
                uid: _.get(itemValue, 'UID', ''),
                pid: _.get(itemValue, 'pid', ''),
                productId: _.get(itemValue, 'productId', ''),
                sku: _.get(itemValue, 'sku', ''),
                mfrNumber: _.get(itemValue, 'mfr_number', ''),
                description: _.get(itemValue, 'description', ''),
                brand: _.get(itemValue, 'brand', ''),
                part: _.get(itemValue, 'part', ''),
                // Add other product transformation logic here
                // This is a simplified version - full implementation would include all fields
            });
        });

        return itemList;
    }

    /**
     * Transform object into pagination
     */
    private _transformPagination(metaInfo: any): any {
        return {
            numberOfPages: metaInfo['Number of Pages'],
            currentPage: metaInfo['Page Number'],
            productsPerPage: metaInfo['Number of Records per Page'],
        };
    }
}