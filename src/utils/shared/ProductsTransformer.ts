import { ItemResponse } from "../../modules/search/search.type";

export interface ProductsTransformerInterface {
    getLowestPrice(products: ItemResponse[], key:string): number
}

export default class ProductsTransformer implements ProductsTransformerInterface  {


    getLowestPrice(products: ItemResponse[] = [], key:string = 'pricing.regular_price'): number {
        const lowestPrice = Math.min(...products.map(product => parseFloat(String(product.pricing?.regularPrice || Infinity))));

        return !isNaN(lowestPrice) && isFinite(lowestPrice) ? lowestPrice : 0;

    }

    /**
   *  Fetured Brands
   *
   * @param Object $collection
   * @access public
   * @return Object
   */
    _transformFeaturedBrands(collection = []) {
        let transformed = [];

        collection.forEach(item => {
            const products = item.items || [];
            transformed = transformed.concat(products);
        });

        return transformed;
    }
}
