import { _ } from 'lodash';
import { BaseTransformer } from '../base/BaseTransformer';
import { IProductTransformer } from '../interfaces/ITransformer';
import { generateProductUri } from '../../core/helpers';
import Image from '../../core/Image';

/**
 * Specialized transformer for product-related SEO transformations
 */
export class SeoProductTransformer extends BaseTransformer implements IProductTransformer {

    /**
     * Transform product data
     */
    transform(input: any): any {
        return this.transformProducts(input, this.getDomain());
    }

    /**
     * Transform record into expected products object output
     */
    transformProducts(collection: any, domain?: string): any {
        const products: any = {} as any;

        if (!collection?.value) {
            return products;
        }

        products.items = this.transformItems(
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
     * Retrieve the product items from the list and formats it
     */
    transformItems(items: any[], attributes: any, domain: string): any[] {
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
                isUniversal: _.get(itemValue, 'universal', '0') !== '0',
                isWorldpac: _.get(itemValue, 'worldpac', '0') !== '0',
                isNew: _.get(itemValue, 'is_new', 0) !== 0,
                publishChannelId: _.get(itemValue, 'publish_channel_id', 0),
                pricing: {
                    shipping: _.get(itemValue, 'pricing.shipping', 0).toFixed(2),
                    handling: _.get(itemValue, 'pricing.handling', 0).toFixed(2),
                    specialPrice: _.get(itemValue, 'pricing.special_price', 0).toFixed(2),
                    saveAmount: _.get(itemValue, 'pricing.save_amount', 0).toFixed(2),
                    savePercent: _.get(itemValue, 'pricing.save_percent', 0).toFixed(2),
                    regularPrice: _.get(itemValue, 'pricing.regular_price', 0).toFixed(2),
                    listPrice: _.get(itemValue, 'pricing.list_price', 0).toFixed(2),
                    corePrice: _.get(itemValue, 'pricing.core', 0).toFixed(2),
                    shippingFactor: _.get(itemValue, 'pricing.shipping_factor', ''),
                },
                warranty: _.get(itemValue, 'product_attributes.Warranty', ''),
                productUri: generateProductUri(itemValue),
                productImageUrl: Image.url(`${_.get(itemValue, 'sku', '')}_1`, domain),
                skuTitle: _.get(itemValue, 'sku_title', ''),
                productAttributes: this.transformAttributes(_.get(itemValue, 'product_attributes', [])),
                skuStatus: _.get(itemValue, 'sku_status', ''),
                bestSeller: _.get(itemValue, 'bestseller', 0) !== 0,
                isClearance: _.get(itemValue, 'isClearance', 0) !== 0,
                isMadeToOrder: _.get(itemValue, 'isMadeToOrder', 0) !== 0,
                isPlBrand: _.get(itemValue, 'isPlBrand', 0) !== 0,
                topLevelCategory: _.get(itemValue, 'wpn_ptl_name', ''),
                category: _.get(itemValue, 'wpn_cat_name', ''),
                subCategory: _.get(itemValue, 'wpn_scat_name', ''),
                fitNotes: this.transformFitNotes(
                    _.get(itemValue, 'fitNotes', [],
                        _.get(itemValue, 'notes', '')),
                ),
                isVendor: _.get(itemValue, 'isVendor', 0) !== 0,
                vehicleFitment: _.get(itemValue, 'combos', []),
            });
        });

        return itemList;
    }

    /**
     * Retrieve the attributes details and formats it
     */
    transformAttributes(attributes: any): any[] {
        const productAttributes = [];

        _.each(attributes, (attribute, key) => {
            productAttributes.push({
                label: key,
                value: attribute,
            });
        });

        return productAttributes;
    }

    /**
     * Retrieve the fit notes details and formats it
     */
    transformFitNotes(fitments: any[], note?: string): any[] {
        const fitmentItems = [];

        _.each(fitments, (fitment) => {
            fitmentItems.push({
                year: _.get(fitment, 'year', ''),
                make: _.get(fitment, 'make', ''),
                model: _.get(fitment, 'model', ''),
                submodel: _.get(fitment, 'submodel', ''),
                engine: _.get(fitment, 'engine', ''),
                fnotes: note,
            });
        });

        return fitmentItems;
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