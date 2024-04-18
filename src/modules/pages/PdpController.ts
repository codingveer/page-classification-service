import {
  merge, get, _, indexOf, set,
} from 'lodash';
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

import Seo from '../../utils/shared/configs/services/Seo';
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
import Content from '../../utils/shared/Content';
import BreadcrumbConfig from '../../utils/shared/configs/services/breadcrumbs';
import Metas from '../../utils/shared/configs/services/metas';
import Widgets from '../../utils/shared/configs/services/widgets';
import VideosConfig from '../../utils/shared/configs/services/videos';
import { convertToUNBXDFormat, decode, getUpdatedPricing, isFalsy } from '../../utils/shared/core/helpers';
import { makes as PrunedMakes } from '../../utils/shared/configs/pruned';
import ArticleTransformer from '../../utils/shared/transformers/ArticleTransformer';
import SeoTransformer from '../../utils/shared/transformers/SeoTransformer';
import CustomerQuestions from '../../utils/shared/CustomerQuestions';
import ProductDetailsError from '../../utils/shared/errors/classes/api/ProductDetailsError';
import Inventory from '../../utils/shared/Inventory'
import Logger from '../../utils/shared/core/Logger';
import { isArray } from 'util';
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

    if (!_.isUndefined(productDetails.error)) {
      return Promise.resolve({ error: productDetails.error });
    }

    if (_.isUndefined(productDetails.sku)) {
      throw new ProductDetailsError(
        NOT_FOUND,
        'No products found.',
        {},
        { query },
      );
    }

    const product = {
      ...productDetails,
      page: _.get(pageAttr, 'page_type', null),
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
        header: _.get(headers, 'page', null),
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

    if (_.get(pageAttr, 'page_type', null) !== 'sku' || this._withUtmTid(request)) {
      _.set(result, 'canonicalUri', '');
      result.meta.tags.push(this.meta.noIndexNoFollow());
    }

    const structuredData = this.structuredData.generate({
      BreadcrumbList: result.breadcrumbs,
      Product: result.productDetails,
      _ratings: _.get(result, 'ratings', null),
      _meta: result.meta,
      _complete: true,
    });

    const productId = _.get(result, 'productDetails.id', null);
    if (!_.isNull(productId) && result.isOOS && !_.isUndefined(structuredData[1])) {
      structuredData[1].offers.availability = 'https://schema.org/OutOfStock';
    }

    _.unset(result, 'isOOS');
    _.unset(result, 'ratings');
    result["structuredData"] = structuredData;

    let metaDesc = '';
    const oeNumber = this._getOENumber(result.productDetails.productAttributes);

    if (_.isUndefined(result.meta.tags)) {
      result.meta.tags = [];
    }

    // transform meta description
    _.forEach(result.meta.tags, (meta, index) => {
      if (meta.properties[0].value === 'description') {
        metaDesc = meta.properties[1].value;
        metaDesc = _.replace(metaDesc, '{manufacturer_num}', _.get(productDetails, 'mfrNumber', ''));
        metaDesc = _.replace(metaDesc, '{oe_num}', oeNumber);

        result.meta.tags[index].properties[1].value = metaDesc;
      }
    });

    result.header = metaDesc;

    result.meta.title = _.replace(
      result.meta.title,
      '{sku_title}',
      _.get(productDetails, 'skuTitle', ''),
    );

    result.meta.title = _.replace(
      result.meta.title,
      '{manufacturer_num}',
      _.get(productDetails, 'mfrNumber', ''),
    );

    const updatedPricing = getUpdatedPricing(productDetails.pricing, result.newPricing);
    _.set(result, 'productDetails.pricing', updatedPricing);
    _.unset(result, 'newPricing');

    _.set(result, 'productDetails.repairTools', result.repairTools);
    _.unset(result, 'repairTools');

    _.set(result, 'productDetails.kitData', result.kitData);
    _.unset(result, 'kitData');

    _.set(result, 'productDetails.upsellProducts', result.crossSellData);
    _.unset(result, 'crossSellData');

    return result;
  }

  _updatedPricing(pricing, newPrice = {}) {
    if (_.isEmpty(pricing)) {
      return {};
    }

    const defaultPrices = {
      regularPrice: _.get(pricing, 'regular_price', _.get(pricing, 'regularPrice', 0)),
      saveAmount: _.get(pricing, 'save_amount', _.get(pricing, 'saveAmount', 0)),
      savePercent: _.get(pricing, 'save_percent', _.get(pricing, 'savePercent', 0)),
      listPrice: _.get(pricing, 'list_price', _.get(pricing, 'listPrice', 0)),
      shipping: _.get(pricing, 'shipping', 0),
      handling: _.get(pricing, 'handling', 0),
      specialPrice: _.get(pricing, 'special_price', _.get(pricing, 'specialPrice', 0)),
      corePrice: _.get(pricing, 'core_price', _.get(pricing, 'corePrice', 0)),
      shippingFactor: _.get(pricing, 'shipping_factor', _.get(pricing, 'shippingFactor', 0)),
    };

    const updatedPrices = {
      regularPrice: _.get(newPrice, 'regular_price', null),
      saveAmount: _.get(newPrice, 'save_amount', null),
      savePercent: _.get(newPrice, 'save_percent', null),
      listPrice: _.get(newPrice, 'list_price', null),
    };

    const finalPrice = {
      ...defaultPrices,
    };

    _.each(defaultPrices, (value, key) => {
      const defaultValue = parseFloat(value);
      const newValue = parseFloat(updatedPrices[key]) || null;
      let finalValue = defaultValue;
      if (newValue && !_.isNull(newValue) && newValue > 0) {
        finalValue = newValue;
      }

      Object.assign(finalPrice, {
        [key]: finalValue.toFixed(2),
      });
    });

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
    const sku = _.get(pageAttr, 'attributes.sku.sku', null);
    const pid = _.get(pageAttr, 'attributes.sku.productId', null);
    const pageType = _.get(pageAttr, 'page_type', null);
    let skuType = productDetails.isPlBrand ? 'SKU_PRIVATE' : 'SKU_BRANDED';

    if (productDetails.isPlBrand && this._getOENumber(productDetails.productAttributes) === '') {
      skuType = 'SKU_PRIVATE_NO_OENUM';
    }

    const headerParams = {
      part: _.get(pageAttr, 'attributes.part.part_name', null),
      brand: _.get(pageAttr, 'attributes.brand.brand_name', null),
      sku: _.get(pageAttr, 'attributes.sku.sku', null),
    };

    const urlSegment = `/${headerParams.sku}`;
    const requestParams = {
      brand: _.get(pageAttr, 'attributes.brand.brandName', null),
      part: _.get(pageAttr, 'attributes.part.partName', null),
      make: _.get(pageAttr, 'attributes.make.make_name', null),
      model: _.get(pageAttr, 'attributes.model.model_name', null),
      year: _.get(pageAttr, 'attributes.year.year', null),
      sku: _.get(pageAttr, 'attributes.sku.sku', null),
    };

    const breadcrumbPromise = breadcrumb.getByPage(BreadcrumbConfig.PDP, {
      first_level_category: productDetails.topLevelCategory,
      second_level_category: productDetails.category,
      part: productDetails.part,
    });

    const blogPosts = this.blog.getPostViaTags({
      brand: _.get(pageAttr, 'attributes.brand.brandName', null),
      part: _.get(pageAttr, 'attributes.part.partName', null),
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
      .then(result => _.get(result, pid, {}))
      .catch((error) => {
        Logger.error(error);

        return {};
      });

    const inventoryCall = inventory.getInventoryById([pid])
      .then((item) => {
        const result = item && item.stock && _.parseInt(item.stock) < 1;

        return result || false;
      })
      .catch((error) => {
        const code = _.isNumber(error.code) ? error.code : INTERNAL_SERVER_ERROR;
        Logger.error(new InventoryError(
          code,
          error.message || 'Unable to process the request.',
          {},
          { productId: pid },
        ));
      });

    const abRepairTools = _.get(query, 'getTools', '0');
    let productToolsData = Promise.resolve(null);
    if (abRepairTools === '1') {
      productToolsData = this.productTools
        .getRepairToolsDetails(pid, abRepairTools)
        .catch((error) => {
          Logger.error(error);

          return null;
        });
    }

    let elsKitData = Promise.resolve(null);

    let kitVehicleData = {};
    let kitFilterByVehicleFlag = '';
    const kitCaller = 'kit';

    if (!productDetails.isKit) {
      kitVehicleData = {
        year: _.get(productDetails, 'attributes.year.year', null),
        make: _.get(productDetails, 'attributes.make.makeName', null),
        model: _.get(productDetails, 'attributes.model.modelName', null),
        submodel: _.get(productDetails, 'attributes.submodel.submodelName', null),
        cylinders: _.get(productDetails, 'attributes.engine.cylinders', null),
        liter: _.get(productDetails, 'attributes.engine.liter', null),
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
      .catch((error:Error) => {
        Logger.error(error);
        return null;
      });


    const abCrossSell = _.get(query, 'getCrossSell', '0');
    let elsCrossSellData = Promise.resolve(null);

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
        year: _.get(productDetails, 'attributes.year.year', null),
        make: _.get(productDetails, 'attributes.make.makeName', null),
        model: _.get(productDetails, 'attributes.model.modelName', null),
        submodel: _.get(productDetails, 'attributes.submodel.submodelName', null),
        cylinders: _.get(productDetails, 'attributes.engine.cylinders', null),
        liter: _.get(productDetails, 'attributes.engine.liter', null),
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
        ).catch((error) => {
          Logger.error(error);

          return null;
        });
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
    _.forEach(productAttr, (productAttributes) => {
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
    const attributes = _.get(pageAttr, 'attributes', undefined);

    if (_.has(attributes, 'year')) {
      attributes.year = {
        yearId: _.get(attributes, 'year.year_id', null),
        year: _.get(attributes, 'year.year', null),
      };
    }

    if (_.has(attributes, 'make')) {
      attributes.make = {
        makeId: _.get(attributes, 'make.make_id', null),
        makeName: _.get(attributes, 'make.make_name', null),
        make: _.get(attributes, 'make.make', null),
      };
    }

    if (_.has(attributes, 'model')) {
      attributes.model = {
        modelId: _.get(attributes, 'model.model_id', null),
        modelName: _.get(attributes, 'model.model_name', null),
        model: _.get(attributes, 'model.model', null),
      };
    }

    if (_.has(attributes, 'submodel')) {
      attributes.submodel = {
        submodelId: _.get(attributes, 'submodel.submodel_id', null),
        submodelName: _.get(attributes, 'submodel.submodel_name', null),
        submodel: _.get(attributes, 'submodel.submodel', null),
      };
    }

    if (_.has(attributes, 'engine')) {
      attributes.engine = {
        engineId: _.get(attributes, 'engine.engine_id', null),
        cylinders: _.get(attributes, 'engine.cylinders', null),
        liter: _.get(attributes, 'engine.liter', null),
      };
    }

    if (_.has(attributes, 'part')) {
      attributes.part = {
        partId: _.get(attributes, 'part.part_id', null),
        partName: _.get(attributes, 'part.part_name', null),
        part: _.get(attributes, 'part.part', null),
      };
    }

    if (_.has(attributes, 'brand')) {
      attributes.brand = {
        brandId: _.get(attributes, 'brand.brand_id', null),
        brandName: _.get(attributes, 'brand.brand_name', null),
        brand: _.get(attributes, 'brand.brand', null),
      };
    }

    if (_.has(attributes, 'sku')) {
      attributes.sku = {
        productId: _.get(attributes, 'sku.product_id', null),
        sku: _.get(attributes, 'sku.sku', null),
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
    let searchParams:{part_name?,brand_name?,sku?};
    const year = _.get(pageAttr, 'attributes.year.year', '');

    if (_.has(pageAttr, 'attributes.part.part_name')) {
      searchParams.part_name = pageAttr.attributes.part.part_name;
    }

    if (_.has(pageAttr, 'attributes.brand.brand_name')) {
      searchParams.brand_name = pageAttr.attributes.brand.brand_name;
    }

    if (_.has(pageAttr, 'attributes.sku.sku')) {
      searchParams.sku = pageAttr.attributes.sku.sku;
    }

    if (/\d{4}-\d{4}/.test(year)) {
      _.set(searchParams, 'yearRange', true);
    }

    if (_.has(request, 'query.vehicle')) {
      _(request.query.vehicle).each((val, key) => {
        _.set(searchParams, `vehicle.${key}`, decode(val));
      });

      return searchParams;
    }

    if (_.has(pageAttr, 'attributes.year.year')) {
      _.set(searchParams, 'vehicle.year', pageAttr.attributes.year.year);
    }

    if (_.has(pageAttr, 'attributes.make.make_name')) {
      _.set(searchParams, 'vehicle.make', pageAttr.attributes.make.make_name);
    }

    if (_.has(pageAttr, 'attributes.model.model_name')) {
      _.set(searchParams, 'vehicle.model', pageAttr.attributes.model.model_name);
    }

    if (_.has(pageAttr, 'attributes.submodel.submodel_name')) {
      _.set(searchParams, 'vehicle.submodel', pageAttr.attributes.submodel.submodel_name);
    }

    if (_.has(pageAttr, 'attributes.engine.cylinders')) {
      _.set(searchParams, 'vehicle.cylinders', pageAttr.attributes.engine.cylinders);
    }

    if (_.has(pageAttr, 'attributes.engine.liter')) {
      _.set(searchParams, 'vehicle.liter', pageAttr.attributes.engine.liter);
    }

    return searchParams;
  }
}
