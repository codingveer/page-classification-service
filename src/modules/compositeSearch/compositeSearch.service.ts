import BaseController from '../../utils/shared/BaseController';
import Products, { ProductsInterface } from '../../utils/shared/Products';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Breadcrumbs from '../../utils/shared/breadcrumbs';
import StrapiWidget from '../../utils/shared/StrapiWidget';
import Widgets from '../../utils/shared/widgets';
import { getUpdatedPricing } from '../../utils/shared/updatedPricing';
import Metas from '../../utils/shared/metas';
import Meta from '../../utils/shared/Meta';
import Vehicle from '../../utils/shared/Vehicle';
import { Product } from '../search/search.type';

export default class SearchController extends BaseController {
    /**
   * Create controller instance.
   */
    products: ProductsInterface;
    breadcrumb: any;
    vehicles: any;
    metas: any;
    widgets: any;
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
   * @param Object $request
   * @param Object $response
   * @access public
   * @return Object
   */
    async search(request, response) {
        const domain = this.getDomain(request);
        const result = await Promise.all(this._aggregatedSearch(domain, request)).then(([
            meta,
            widgets,
            products,
            realtimePrice,
            breadcrumbs,
            years,
        ]): any => {
            const { redirect } = products;

            if (products && products.items && realtimePrice) {
                products.items.forEach((product, idx) => {
                    const id = product.id;
                    const pricing = product.pricing;
                    const newPricing = realtimePrice[id] || {};
                    const updatedPricing = getUpdatedPricing(pricing, newPricing);

                    products.items[idx].pricing = updatedPricing;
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
            console.log('yy', error)
        })

        return response.withData(result);
    }

    _aggregatedSearch(domain, request): any {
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
   * @param {Object} query
   *
   * @returns {Object}
   */
    _extractVehicleParams(query) {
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
   * @param {Object} query
   *
   * @returns {Object}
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
   * @param {Object} query
   *
   * @returns {Object}
   */
    _extractBreadcrumbTypes(selectedPart) {
        if (selectedPart) {
            return Breadcrumbs.SEARCH_PART;
        }

        return Breadcrumbs.SEARCH_KEYWORDS;
    }
}
