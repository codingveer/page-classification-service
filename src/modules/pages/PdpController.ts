import { compositeErrorHandler } from '../../utils/shared/errors/handlers';
import { INTERNAL_SERVER_ERROR, NOT_FOUND } from 'http-status-codes';
import ProductTools from '../../utils/shared/ProductTools';
import { InventoryError} from '../../utils/shared/errors/classes/api';
import PageNotFound from './PagenotfoundController.controller';
import PageRedirect from './PageredirectController.controller';
import WidgetsConfig from '../../utils/shared/configs/services/widgets'
import PagesConfig from '../../utils/shared/configs/services/pages'
import MetaConfig from '../../utils/shared/configs/services/metas';
import Catalog from '../../utils/shared/Catalog';
import BaseController from '../../utils/shared/BaseController';
import Vehicle from '../../utils/shared/Vehicle';
import StrapiWidget from '../../utils/shared/StrapiWidget';
import Blogs from '../../utils/shared/Blog';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Meta from '../../utils/shared/Meta';
import Videos from '../../utils/shared/Videos';
import Headings from '../../utils/shared/Headings';
import StructuredData from '../../utils/shared/StructuredData';
import Products from '../../utils/shared/Products';
import CustomerReview from '../../utils/shared/CustomerReview';
import BreadcrumbConfig from '../../utils/shared/configs/services/breadcrumbs';
import { decode, getUpdatedPricing, isFalsy } from '../../utils/shared/core/helpers';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';
import ProductDetailsError from '../../utils/shared/errors/classes/api/ProductDetailsError';
import Inventory from '../../utils/shared/Inventory'
import Logger from '../../utils/shared/core/Logger';
import { isArray } from 'util';
import { InventoryResponse } from '../inventory/inventory.type';
/**
 * @deprecated since 1.41.0
 *
 * This class is no longer maintained
 * Please use src/controllers/api/v2/PdpController.js
 */
export default class PdpControllerv2 extends BaseController {
  breadcrumb: Breadcrumb;
  meta: Meta;
  vehicle: Vehicle;
  widgets: StrapiWidget;
  products: Products;
  videos: Videos;
  blog: Blogs;
  structuredData: StructuredData;
  headings: Headings;
  questions: CustomerQuestions;
  reviews: CustomerReview;
  pageNotFound: PageNotFound;
  pageRedirect: PageRedirect;
  catalog: Catalog;
  inventory: Inventory;
  productTools: ProductTools;
  /**
   * Create controller instance.
   */
  constructor() {
    super();
    this.pageNotFound = new PageNotFound();
    this.pageRedirect = new PageRedirect();
    this.breadcrumb = new Breadcrumb();
    this.meta = new Meta();
    this.vehicle = new Vehicle();
    this.widgets = new StrapiWidget();
    this.catalog = new Catalog();
    this.products = new Products();
    this.videos = new Videos();
    this.blog = new Blogs();
    this.structuredData = new StructuredData();
    this.headings = new Headings();
    this.inventory = new Inventory();
    this.questions = new CustomerQuestions();
    this.reviews = new CustomerReview();
    this.productTools = new ProductTools();
  }

  /**
   * Get response data for product details page
   *
   * @param {Object} request
   * @param {String} domain
   * @param {Object} pageAttr
   */
  async index(request, domain, pageAttr?) {
    const { query } = request;
    const productDetails:any = await this._getProductDetails(domain,
      pageAttr,
      request)
      .then(result => Promise.resolve(result));

    if (!productDetails.error) {
      return Promise.resolve({ error: productDetails.error });
    }

    if ((productDetails.sku)) {
      throw new ProductDetailsError(
        NOT_FOUND,
        'No products found.',
        {},
        { query },
      );
    }

    const product = {
      ...productDetails,
      page: this._get(pageAttr, 'page_type', null),
      attributes: this._getAttr(pageAttr),
    };

    const result:any = await Promise.all(this._aggregatedCall(domain,
      pageAttr,
      product,
      query))
      .then(([
        years,
        breadcrumbs,
        meta,
        widgets,
        vehicleFitments,
        videos,
        blogs,
        headers,
        ratings,
        questions,
        reviews,
        newPricing,
        isOOS,
        repairTools,
        kitData,
        crossSellData,
      ]) => Promise.resolve({
        breadcrumbs,
        blogs,
        header: this._get(headers, 'page', null),
        meta,
        ratings,
        vehicleFitments,
        videos,
        widgets,
        years,
        questions,
        reviews,
        newPricing,
        isOOS,
        repairTools,
        kitData,
        crossSellData,
      }));

    result.productDetails = product;

    if (this._get(pageAttr, 'page_type', null) !== 'sku' || this._withUtmTid(request)) {
     result['canonicalUri']= '';
      result.meta.tags.push(this.meta.noIndexNoFollow());
    }

    const structuredData = this.structuredData.generate({
      BreadcrumbList: result.breadcrumbs,
      Product: result.productDetails,
      _ratings: this._get(result, 'ratings', null),
      _meta: result.meta,
      _complete: true,
    });

    const productId = this._get(result, 'productDetails.id', null);
    if (productId !== null && result.isOOS && typeof structuredData[1] !== 'undefined') {
      structuredData[1].offers.availability = 'https://schema.org/OutOfStock';
    }

   delete result.isOOS;
   delete result.ratings;
    result["structuredData"] = structuredData;

    let metaDesc = '';
    const oeNumber = this._getOENumber(result.productDetails.productAttributes);

    if (typeof result.meta.tags==='undefined') {
      result.meta.tags = [];
    }

    // transform meta description
    result.meta.tags.forEach( (meta, index) => {
      if (meta.properties[0].value === 'description') {
        metaDesc = meta.properties[1].value;
        metaDesc = metaDesc.replace('{manufacturer_num}', this._get(productDetails, 'mfrNumber', ''));
        metaDesc = metaDesc.replace('{oe_num}', oeNumber);

        result.meta.tags[index].properties[1].value = metaDesc;
      }
    });

    result.header = metaDesc;

    result.meta.title = result.meta.title.replace(
      '{sku_title}',
      this._get(productDetails, 'skuTitle', ''),
    );

    result.meta.title = result.meta.title.replace(
      '{manufacturer_num}',
      this._get(productDetails, 'mfrNumber', ''),
    );

    const updatedPricing = getUpdatedPricing(productDetails.pricing, result.newPricing);
    result.productDetails.pricing= updatedPricing;
    delete result.newPricing;

    result.productDetails.repairTools= result.repairTools;
    delete result.repairTools;

    result.productDetails.kitData= result.kitData;
    delete result.kitData;

    result.productDetails.upsellProducts= result.crossSellData;
    delete result.crossSellData;

    return result;
  }

  _updatedPricing(pricing, newPrice = {}) {
    if (Object.keys(pricing).length===0) {
      return {};
    }

    const defaultPrices = {
      regularPrice: this._get(pricing, 'regular_price', this._get(pricing, 'regularPrice', 0)),
      saveAmount: this._get(pricing, 'save_amount', this._get(pricing, 'saveAmount', 0)),
      savePercent: this._get(pricing, 'save_percent', this._get(pricing, 'savePercent', 0)),
      listPrice: this._get(pricing, 'list_price', this._get(pricing, 'listPrice', 0)),
      shipping: this._get(pricing, 'shipping', 0),
      handling: this._get(pricing, 'handling', 0),
      specialPrice: this._get(pricing, 'special_price', this._get(pricing, 'specialPrice', 0)),
      corePrice: this._get(pricing, 'core_price', this._get(pricing, 'corePrice', 0)),
      shippingFactor: this._get(pricing, 'shipping_factor', this._get(pricing, 'shippingFactor', 0)),
    };

    const updatedPrices = {
      regularPrice: this._get(newPrice, 'regular_price', null),
      saveAmount: this._get(newPrice, 'save_amount', null),
      savePercent: this._get(newPrice, 'save_percent', null),
      listPrice: this._get(newPrice, 'list_price', null),
    };

    const finalPrice = {
      ...defaultPrices,
    };

    for(let key in defaultPrices ) {
      const defaultValue = parseFloat(defaultPrices[key]);
      const newValue = parseFloat(updatedPrices[key]) || null;
      let finalValue = defaultValue;
      if (newValue && ! newValue===null && newValue > 0) {
        finalValue = newValue;
      }

      Object.assign(finalPrice, {
        [key]: finalValue.toFixed(2),
      });
    };

    return finalPrice;
  }


  _withUtmTid(request) {
    const { query } = request;
    const queryArrKeys = Object.keys(query);
    let withUtmTid = false;

    queryArrKeys.forEach((key) => {
      const lowKey = key.toLowerCase();
      if (lowKey.includes('utm_') || lowKey === 'tid') {
        withUtmTid = true;
      }
    });

    return withUtmTid;
  }

  _getProductDetails(domain, pageAttr, request) {
    const products = this.products.setDomain(domain);
    const searchParams = this._getSearchParams(request, pageAttr);

    const isPla = !isFalsy(request.query.TID) || !isFalsy(request.query.tid);
    const productPromise = products.elsDetails(searchParams, isPla);

    return productPromise.catch(compositeErrorHandler);
  }

  /**
   * Aggregate service calls for product detail page.
   *
   * @param {String} domain
   * @param {Object} pageAttr
   * @param {Object} productDetails
   * @param {Object} query
   */
  _aggregatedCall(
    domain,
    pageAttr,
    productDetails,
    query,
  ) {
    const vehicle = this.vehicle.setDomain(domain);
    const breadcrumb = this.breadcrumb.setDomain(domain);
    const meta = this.meta.setDomain(domain);
    const widgets = this.widgets.setDomain(domain);
    const catalog = this.catalog.setDomain(domain);
    const videos = this.videos.setDomain(domain);
    const headings = this.headings.setDomain(domain);
    const structuredData = this.structuredData.setDomain(domain);
    const questions = this.questions.setDomain(domain);
    const reviews = this.reviews.setDomain(domain);
    const inventory = this.inventory.setDomain(domain);
    const sku = this._get(pageAttr, 'attributes.sku.sku', null);
    const pid = this._get(pageAttr, 'attributes.sku.productId', null);
    const pageType = this._get(pageAttr, 'page_type', null);
    let skuType = productDetails.isPlBrand ? 'SKU_PRIVATE' : 'SKU_BRANDED';

    if (productDetails.isPlBrand && this._getOENumber(productDetails.productAttributes) === '') {
      skuType = 'SKU_PRIVATE_NO_OENUM';
    }

    const headerParams = {
      part: this._get(pageAttr, 'attributes.part.part_name', null),
      brand: this._get(pageAttr, 'attributes.brand.brand_name', null),
      sku: this._get(pageAttr, 'attributes.sku.sku', null),
    };

    const urlSegment = `/${headerParams.sku}`;
    const requestParams = {
      brand: this._get(pageAttr, 'attributes.brand.brandName', null),
      part: this._get(pageAttr, 'attributes.part.partName', null),
      make: this._get(pageAttr, 'attributes.make.make_name', null),
      model: this._get(pageAttr, 'attributes.model.model_name', null),
      year: this._get(pageAttr, 'attributes.year.year', null),
      sku: this._get(pageAttr, 'attributes.sku.sku', null),
    };

    const breadcrumbPromise = breadcrumb.getByPage(BreadcrumbConfig.PDP, {
      first_level_category: productDetails.topLevelCategory,
      second_level_category: productDetails.category,
      part: productDetails.part,
    });

    const blogPosts = this.blog.getPostViaTags({
      brand: this._get(pageAttr, 'attributes.brand.brandName', null),
      part: this._get(pageAttr, 'attributes.part.partName', null),
    }, pageType, 3)
      .catch(compositeErrorHandler);

    let vehicleFitments = {};
    vehicleFitments = catalog.getElsVehicleFitments(requestParams).catch(compositeErrorHandler);

    const customerQuestions = questions.getQuestionPdp(pid, urlSegment)
      .catch(compositeErrorHandler);

    const productListing = { items: productDetails };
    const customerReviews = reviews
      .getSkuReviews(pid, urlSegment, productListing)
      .catch(compositeErrorHandler);

    const years = vehicle.elsYears();

    const rtpiCall = this.products._getUpdatedPrices(pid, domain)
      .then(result => this._get(result, pid, {}))
      .catch((error) => {
        Logger.error(error);

        return {};
      });

    const inventoryCall = inventory.getInventoryById([pid])
      .then((item:{stock?}) => {
        const result = item && item.stock && parseInt(item.stock)< 1;
        return result || false;
      })
      .catch((error) => {
        const code = isNaN(error.code) ? error.code : INTERNAL_SERVER_ERROR;
        Logger.error(new InventoryError(
          code,
          error.message || 'Unable to process the request.',
          {},
          { productId: pid },
        ));
      });

    const abRepairTools = this._get(query, 'getTools', '0');
    let productToolsData:any = Promise.resolve(null);
    if (abRepairTools === '1') {
      productToolsData = this.productTools
        .getRepairToolsDetails(pid, abRepairTools)  
    }

    let elsKitData:any = Promise.resolve(null);

    let kitVehicleData = {};
    let kitFilterByVehicleFlag = '';
    const kitCaller = 'kit';

    if (!productDetails.isKit) {
      kitVehicleData = {
        year: this._get(productDetails, 'attributes.year.year', null),
        make: this._get(productDetails, 'attributes.make.makeName', null),
        model: this._get(productDetails, 'attributes.model.modelName', null),
        submodel: this._get(productDetails, 'attributes.submodel.submodelName', null),
        cylinders: this._get(productDetails, 'attributes.engine.cylinders', null),
        liter: this._get(productDetails, 'attributes.engine.liter', null),
      };

      const hasKitVehicleData = Object.values(kitVehicleData).filter(item => item);
      kitFilterByVehicleFlag = `&filterByVehicle=${Boolean(hasKitVehicleData.length)}`;
    }

    elsKitData = this.products
      ._elsGetMultipleProducts(
        productDetails.setKitProductIds,
        kitVehicleData,
        kitFilterByVehicleFlag,
        kitCaller,
      )
      


    const abCrossSell = this._get(query, 'getCrossSell', '0');
    let elsCrossSellData:any = Promise.resolve(null);

    const hasUpSellProductIds = Boolean(
      productDetails.upsellProductIds
     && isArray(productDetails.upsellProductIds)
     && productDetails.upsellProductIds.lenngth > 0,
    );

    const shouldFetchCrossSellData = hasUpSellProductIds
      ? String(productDetails.id) !== String(productDetails.upsellProductIds[0])
      : false;

    if (abCrossSell === '1' && !productDetails.isPlBrand && shouldFetchCrossSellData) {
      const crossSellVehicleData = {
        year: this._get(productDetails, 'attributes.year.year', null),
        make: this._get(productDetails, 'attributes.make.makeName', null),
        model: this._get(productDetails, 'attributes.model.modelName', null),
        submodel: this._get(productDetails, 'attributes.submodel.submodelName', null),
        cylinders: this._get(productDetails, 'attributes.engine.cylinders', null),
        liter: this._get(productDetails, 'attributes.engine.liter', null),
      };
      const hasCrossSellVehicleData = Object.values(crossSellVehicleData).filter(item => item);
      const crossSellFilterByVehicleFlag = `&filterByVehicle=${Boolean(hasCrossSellVehicleData.length)}`;
      const crossSellCaller = 'crossSell';

      elsCrossSellData = this.products
        ._elsGetMultipleProducts(
          productDetails.upsellProductIds,
          crossSellVehicleData,
          crossSellFilterByVehicleFlag,
          crossSellCaller,
        )
    }


    return [
      years.catch(compositeErrorHandler),
      breadcrumbPromise.catch(compositeErrorHandler),
      meta.getByPage(MetaConfig[skuType], requestParams, '').catch(compositeErrorHandler),
      widgets.getByPage(WidgetsConfig.SKU_PAGE),
      vehicleFitments,
      videos.getVideoBySku(sku).catch(compositeErrorHandler),
      blogPosts,
      headings.getPageHeader(PagesConfig.sku, headerParams).catch(compositeErrorHandler),
      structuredData.getRatings([pid]).catch(compositeErrorHandler),
      customerQuestions,
      customerReviews,
      rtpiCall,
      inventoryCall,
      productToolsData,
      elsKitData,
      elsCrossSellData,
    ];
  }

  /**
   * Get OE Number from product attributes
   *
   * @param {Object} productAttributes
   *
   * @returns {String}
   */
  _getOENumber(productAttr) {
    let OENumber = '';
    productAttr.forEach((productAttributes) => {
      if (productAttributes.label === 'Replaces OE Number') {
        OENumber = productAttributes.value;
      }
    });

    return OENumber;
  }

  /**
   * Transform attributes node
   *
   * @param {Object} request
   * @param {Object} pageAttr
   *
   * @returns {Object}
   */
  _getAttr(pageAttr) {
    const attributes = this._get(pageAttr, 'attributes', undefined);

    if ( 'year' in attributes) {
      attributes.year = {
        yearId: this._get(attributes, 'year.year_id', null),
        year: this._get(attributes, 'year.year', null),
      };
    }

    if (( 'make' in attributes)) {
      attributes.make = {
        makeId: this._get(attributes, 'make.make_id', null),
        makeName: this._get(attributes, 'make.make_name', null),
        make: this._get(attributes, 'make.make', null),
      };
    }

    if (( 'model' in attributes)) {
      attributes.model = {
        modelId: this._get(attributes, 'model.model_id', null),
        modelName: this._get(attributes, 'model.model_name', null),
        model: this._get(attributes, 'model.model', null),
      };
    }

    if (( 'submodel' in attributes)) {
      attributes.submodel = {
        submodelId: this._get(attributes, 'submodel.submodel_id', null),
        submodelName: this._get(attributes, 'submodel.submodel_name', null),
        submodel: this._get(attributes, 'submodel.submodel', null),
      };
    }

    if (( 'engine' in attributes)) {
      attributes.engine = {
        engineId: this._get(attributes, 'engine.engine_id', null),
        cylinders: this._get(attributes, 'engine.cylinders', null),
        liter: this._get(attributes, 'engine.liter', null),
      };
    }

    if (( 'part' in attributes)) {
      attributes.part = {
        partId: this._get(attributes, 'part.part_id', null),
        partName: this._get(attributes, 'part.part_name', null),
        part: this._get(attributes, 'part.part', null),
      };
    }

    if (( 'brand' in attributes)) {
      attributes.brand = {
        brandId: this._get(attributes, 'brand.brand_id', null),
        brandName: this._get(attributes, 'brand.brand_name', null),
        brand: this._get(attributes, 'brand.brand', null),
      };
    }

    if (( 'sku' in attributes)) {
      attributes.sku = {
        productId: this._get(attributes, 'sku.product_id', null),
        sku: this._get(attributes, 'sku.sku', null),
      };
    }

    return attributes;
  }

  /**
   * Get search params
   *
   * @param {Object} request
   * @param {Object} pageAttr
   *
   * @returns {Object}
   */
  _getSearchParams(request, pageAttr) {
    const searchParams:{part_name?,brand_name?,sku?}={};
    const year = this._get(pageAttr, 'attributes.year.year', '');

    if (('attributes.part.part_name' in pageAttr)) {
      searchParams.part_name = pageAttr.attributes.part.part_name;
    }

    if (('attributes.brand.brand_name'in pageAttr)) {
      searchParams.brand_name = pageAttr.attributes.brand.brand_name;
    }

    if (('attributes.sku.sku' in pageAttr)) {
      searchParams.sku = pageAttr.attributes.sku.sku;
    }

    if (/\d{4}-\d{4}/.test(year)) {
      searchParams['yearRange']= true;
    }

    if (( 'query.vehicle' in request)) {
      (request.query.vehicle).each((val, key) => {
       searchParams['vehicle'].key= decode(val);
      });
      return searchParams;
    }

    if (('attributes.year.year' in pageAttr)) {
      searchParams['vehicle.year']= pageAttr.attributes.year.year;
    }

    if (('attributes.make.make_name' in pageAttr)) {
    searchParams['vehicle.make']= pageAttr.attributes.make.make_name;
    }

    if (('attributes.model.model_name' in pageAttr)) {
      searchParams['vehicle.model']= pageAttr.attributes.model.model_name;
    }

    if (('attributes.submodel.submodel_name' in pageAttr)) {
      searchParams['vehicle.submodel']= pageAttr.attributes.submodel.submodel_name;
    }

    if (('attributes.engine.cylinders' in pageAttr)) {
      searchParams['vehicle.cylinders']= pageAttr.attributes.engine.cylinders;
    }

    if (('attributes.engine.liter' in pageAttr)) {
      searchParams['vehicle.liter']= pageAttr.attributes.engine.liter;
    }

    return searchParams;
  }

  _get(object, path, defaultValue?) {
    const keys = path.split('.');
    let result = object;
  
    for (const key of keys) {
      if (result && typeof result === 'object' && key in result) {
        result = result[key];
      } else {
        return defaultValue;
      }
    }
  
    return result !== undefined ? result : defaultValue;
  };
}
