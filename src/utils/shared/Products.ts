import Rtpi, { RTPI } from './Rtpi';
import ApiService from './ApiService';
import ProductsTransformer, { ProductsTransformerInterface } from './ProductsTransformer';
import searchHandler, { promotionsHandler } from '../../modules/search/search.service';
import { FastifyRequest } from 'fastify';
import { ItemResponse, Product } from '../../modules/search/search.type';
import { UpdatePriceObject } from '../../modules/recommendation/recommendation.type';
export interface ProductsInterface extends ApiService {
    productDiscoverySearch(request: FastifyRequest): Promise<Product>;
    getLowestPrice(products: ItemResponse[], key: string): number;
    getUpdatedPrices(id: number[] | string[], domain: string): Promise<UpdatePriceObject>;
}

export default class Products extends ApiService implements ProductsInterface {
    /** @inheritdoc */
    rtpi: RTPI;
    transformer: ProductsTransformerInterface;
    constructor() {
        super();

        this.rtpi = new Rtpi();
        this.transformer = new ProductsTransformer();
    }

    async productDiscoverySearch(request) {
        if(request.routerPath === '/v2/promotions') return promotionsHandler(request)
        return searchHandler(request);
    }

    /**
   * Get updated prices.
   *
   * @param {Array|Integer} id
   * @param {String} domain
   *
   * @returns {Promise<Object>}
   */
    getUpdatedPrices(id: number[], domain: string) {
        return this.rtpi.setDomain(domain).getPrices(id);
    }


    getLowestPrice(products = [], key = 'pricing.regular_price') {
        return this.transformer.getLowestPrice(products, key);
    }
}
