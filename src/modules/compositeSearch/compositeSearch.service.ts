import BaseController from '../../utils/shared/BaseController';
import Products from '../../utils/shared/Products';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Breadcrumbs from '../../utils/shared/breadcrumbs';
import StrapiWidget from '../../utils/shared/StrapiWidget';
import Widgets from '../../utils/shared/widgets';
import { getUpdatedPricing } from '../../utils/shared/updatedPricing'; 
import preloadMiddleware from '../../utils/shared/preload';
import { error } from 'console';

// import Vehicle from './helpers/Vehicle';
// import Meta from './helpers/Meta';
// import Metas from './helpers/metas';

export default class SearchController extends BaseController {
  /**
   * Create controller instance.
   */
  products: any;
  breadcrumb: any;
  vehicles: any;
  metas: any;
  widgets: any;
  // getDomain: any
  constructor() {
    super();

    this.products = new Products();
    this.breadcrumb = new Breadcrumb();
    this.widgets = new StrapiWidget();
    // this.vehicles = new Vehicle();
    // this.metas = new Meta();
  }

  /**
   * Aggregate api responses for Search.
   *
   * @param Object $request
   * @param Object $response
   * @access public
   * @return Object
   */
  // async search(request, response) {
  //   const domain = this.getDomain(request);
  //   const res =  await this._aggregatedSearch(domain, request)
  //   return res
  // }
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
// debugger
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
    // return result
  }

  

 
//  async  _aggregatedSearch(domain, request) {
//     const { query } = request;
//     const products = this.products.setDomain(domain);
//     const productPromise = await products.elsSearch(query, 'search');
//     return productPromise 
//   }
//  /**
//    * Aggregate service calls for Search.
//    *
//    * @param String $domain
//    * @param Object $request
//    * @access public
//    * @return Array
//    */
_aggregatedSearch(domain, request): any {
  const { query } = request;
  // const metas = this.metas.setDomain(domain);
  const products = this.products.setDomain(domain);
  const breadcrumb = this.breadcrumb.setDomain(domain);
  // const vehicles = this.vehicles.setDomain(domain);
  const widgets = this.widgets.setDomain(domain);
  const productPromise = products.elsSearch(query, 'search');

  const rtpiPromise = productPromise
    .then(productList => products._getUpdatedPrices(productList.productIds, domain))
    .catch((error) => {
      // Logger.error(error);

      return {};
    });

  const breadcrumbs = productPromise
    .then(productResult => breadcrumb.getByPage(
      this._extractBreadcrumbTypes(productResult.selectedPart),
      this._extractBreadcrumbParams({
        q: query.q,
        selectedPart: productResult.selectedPart,
        part: productResult.items[0].part,
        topLevelCategory: productResult.items[0].topLevelCategory,
        category: productResult.items[0].category,
      }),
    ));

  // const years = vehicles.elsYears();
  const years = [
    2024, 2023, 2022, 2021, 2020,
    2019, 2018, 2017, 2016, 2015,
    2014, 2013, 2012, 2011, 2010,
    2009, 2008, 2007, 2006, 2005,
    2004, 2003, 2002, 2001, 2000,
    1999, 1998, 1997, 1996, 1995,
    1994, 1993, 1992, 1991, 1990
  ];
  const metas = {
    "title": "CarParts.com - Discount Auto Body Parts Online, Cheap Aftermarket Parts",
    "tags": [
      {
        "properties": [
          {
            "key": "charset",
            "value": "utf-8"
          }
        ]
      },
      {
        "properties": [
          {
            "key": "name",
            "value": "description"
          },
          {
            "key": "content",
            "value": "Shop for discount auto parts at CarParts.com - the cheapest online source for all your aftermarket parts and accessories needs..."
          }
        ]
      }
    ]
  }

  // const allWidgets = 
  const widget = widgets.getByPage(Widgets.SEARCH)

// debugger
  return [
    metas,
    widget,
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
