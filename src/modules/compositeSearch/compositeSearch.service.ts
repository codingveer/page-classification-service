import BaseController from '../../utils/shared/BaseController';
import Products, { ProductsInterface } from '../../utils/shared/Products';
import Breadcrumb, { BreadcrumbInterface } from '../../utils/shared/Breadcrumb';
import Breadcrumbs from '../../utils/shared/breadcrumbs';
import StrapiWidget, { StrapiWidgetInterface } from '../../utils/shared/StrapiWidget';
import Widgets from '../../utils/shared/widgets';
import { getUpdatedPricing } from '../../utils/shared/updatedPricing';
import Metas from '../../utils/shared/metas';
import Meta, { MetaInterface } from '../../utils/shared/Meta';
import Vehicle, { VehicleInterface } from '../../utils/shared/Vehicle';
import { Pricing, Product, SearchRequest } from '../search/search.type';
import { FastifyReply, FastifyRequest } from 'fastify';
import { UpdatePriceObject } from '../recommendation/recommendation.type';
import { RedirectResponse, Response } from './compositeSearch.type';

export default class SearchController extends BaseController {
    /**
   * Create controller instance.
   */
    products: ProductsInterface;
    breadcrumb: BreadcrumbInterface;
    vehicles: VehicleInterface;
    metas: MetaInterface;
    widgets: StrapiWidgetInterface;

    constructor() {
        super();

        this.products = new Products();
        this.breadcrumb = new Breadcrumb();
        this.widgets = new StrapiWidget();
        this.vehicles = new Vehicle();
        this.metas = new Meta();
    }

    /**
   * Aggregate api responses for Search.
   *
   * @param object $request
   * @param object $response
   * @access public
   * @return object
   */
    async search(
        request: FastifyRequest<{Querystring: SearchRequest}>, 
        reply: FastifyReply & {withData: (result: Response | RedirectResponse ) => object}
    ) {
        const domain = this.getDomain(request);
        const result = await Promise.all(this._aggregatedSearch(domain, request)).then(([
            meta,
            widgets,
            products,
            realtimePrice,
            breadcrumbs,
            years,
        ]): Promise< Response | RedirectResponse > => {
            const { redirect } = products;

            if (products && products.items && realtimePrice) {
                products.items.forEach((product, idx) => {
                    const id = product.id;
                    const pricing = product.pricing;
                    const newPricing = realtimePrice[id] || {};
                    const updatedPricing = getUpdatedPricing(pricing, newPricing);

                    products.items[idx].pricing = updatedPricing as Pricing;
                });
            }


            if (redirect) {
                return Promise.resolve({
                    pageType: 'page_redirect',
                    redirectUri: redirect.value,
                    requestUri: `/search?q=${request.query.q}`,
                    statusCode: 303,
                });
            }

            return Promise.resolve({
                meta,
                widgets,
                products,
                breadcrumbs,
                years,
                pageType: Widgets.SEARCH,
            });
        }).catch(error => {
            throw new Error(error)
        })

        return reply.withData(result);
    }

    /**
   * Aggregate service calls for Search.
   *
   * @param String $domain
   * @param object $request
   * @access public
   * @return Array
   */
    _aggregatedSearch(
        domain: string, 
        request: FastifyRequest<{Querystring: SearchRequest}>
    ): [
            Promise<object>, 
            Promise<object>, 
            Promise<Product>, 
            Promise<UpdatePriceObject>, 
            Promise<object>, 
            Promise<object>
        ]{
        const { query } = request;
        const metas = this.metas.setDomain(domain);
        const products = this.products.setDomain(domain);
        const breadcrumb = this.breadcrumb.setDomain(domain);
        const vehicles = this.vehicles.setDomain(domain);
        const widgets = this.widgets.setDomain(domain);
        const productPromise = products.productDiscoverySearch(request);

        const rtpiPromise = productPromise
            .then(productList => products.getUpdatedPrices(productList.productIds, domain))
            .catch((error) => {
                throw new Error(error);
            });

        const breadcrumbs = productPromise
            .then((productResult: Product) => breadcrumb.getByPage(
                this._extractBreadcrumbTypes(productResult.selectedPart),
                this._extractBreadcrumbParams({
                    q: query.q,
                    selectedPart: productResult.selectedPart,
                    part: productResult.items[0].part,
                    topLevelCategory: productResult.items[0].topLevelCategory,
                    category: productResult.items[0].category,
                }),
            ));

        const years = vehicles.elsYears();

        return [
            metas.getByPage(Metas.SEARCH, query),
            widgets.getByPage(Widgets.SEARCH),
            productPromise,
            rtpiPromise,
            breadcrumbs,
            years,
        ];
    }

    /**
   * Extract vehicle parameter for related categories from query.
   *
   * @param {object} query
   *
   * @returns {object}
   */
    _extractVehicleParams(query: SearchRequest) {
        const { vehicle } = query;

        if (vehicle) {
            return {
                year: vehicle.year,
                make: vehicle.make,
                model: vehicle.model,
            };
        }

        return {};
    }

    /**
   * Extract breadcrumbs parameter.
   *
   * @param {object} query
   *
   * @returns {object}
   */
    _extractBreadcrumbParams(params) {
        let query = {};

        if (params.selectedPart) {
            query = {
                first_level_category: params.topLevelCategory,
                second_level_category: params.category,
                part: params.part,
            };
        } else {
            query = {
                keywords: params.q ?? params.part,
            };
        }

        return query;
    }

    /**
   * Extract breadcrumbs parameter.
   *
   * @param {object} query
   *
   * @returns {object}
   */
    _extractBreadcrumbTypes(selectedPart: string) {
        if (selectedPart) {
            return Breadcrumbs.SEARCH_PART;
        }

        return Breadcrumbs.SEARCH_KEYWORDS;
    }
}
