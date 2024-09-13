import Promise from 'bluebird';
import BaseController from '../../utils/shared/BaseController';
import Breadcrumb from '../../utils/shared/Breadcrumb';
import Seo from '../../utils/shared/Seo'; //done
import Page from '../../utils/shared/Page'; //done
import Meta from '../../utils/shared/Meta'; // need to edit import to folder based
import Vehicle from '../../utils/shared/Vehicle'; //need to edit import to folder based
import Catalog from '../../utils/shared/Catalog'; //done
import UrlFormatter from '../../utils/shared/core/library/seo/url/formatter'; //done, will find error inside the sub files
import { compositeErrorHandler } from '../../utils/shared/errors/handlers'; //done
import BreadcrumbsConfig from '../../utils/shared/breadcrumbs';
import WidgetsConfig from '../../utils/shared/widgets';
import MetasConfig from '../../utils/shared/metas';

export default class DirectoryController extends BaseController {

    prefix: string;
    breadcrumb: Breadcrumb;
    seo: Seo;
    page: Page;
    vehicles: Vehicle;
    catalog: Catalog;
    urlFormatter: UrlFormatter;
    meta: Meta;
    widgetsConfig: object;
    metasConfig: object;
    breadcrumbsConfig: object;
    options: object;

    make: string;
    model: string;
    brand: string;
    part: string;
    pageType: string;
    WidgetsKey: string;
    metasKey: string;
    breadcrumbsKey: string;

    /**
     * Create controller instance.
     */
    constructor() {
        super();

        this.prefix = 'directory_';
        this.breadcrumb = new Breadcrumb();
        this.seo = new Seo();
        this.page = new Page();
        this.vehicles = new Vehicle();
        this.catalog = new Catalog();
        this.urlFormatter = new UrlFormatter();
        this.meta = new Meta();
        this.widgetsConfig = WidgetsConfig?.DIRECTORY ?? {}
        this.metasConfig = MetasConfig?.DIRECTORY ?? {}
        this.breadcrumbsConfig = BreadcrumbsConfig?.DIRECTORY ?? {}
        this.options = {};

        this.make = '';
        this.model = '';
        this.brand = '';
        this.part = '';
        this.pageType = '';
        this.WidgetsKey = '';
        this.metasKey = '';
        this.breadcrumbsKey = '';
    }

    setPageType(pageType) {
        this.pageType = pageType;

        return this;
    }

    setWidgetsKey(pageType) {
        this.WidgetsKey = (
            this.widgetsConfig[pageType.toUpperCase()] || ''
        );

        return this;
    }

    setMetasKey(pageType) {
        this.metasKey = this.metasConfig[pageType.toUpperCase()] || ''

        return this;
    }

    setBreadcrumbsKey(pageType) {
        this.breadcrumbsKey = this.breadcrumbsConfig[pageType.toUpperCase()] || ''

        return this;
    }

    getMake() {
        return this.make;
    }

    getModel() {
        return this.model;
    }

    getPageType() {
        return this.pageType;
    }

    getWidgetsKey() {
        return this.WidgetsKey;
    }

    getMetasKey() {
        return this.metasKey;
    }

    getBreadcrumbsKey() {
        return this.breadcrumbsKey;
    }

    /**
     * Get Makes & make/model
     *
     * @param {Object} request
     * @param {Object} response
     * @returns {Object} response
     */
    async makes(request, response) {
        const pageType = 'make';


        this.setPageType(`${pageType}`);


        this.setWidgetsKey(this.getPageType());
        this.setMetasKey(this.getPageType());
        this.setBreadcrumbsKey(this.getPageType());

        this.options = {
            lookup: 'part',
            display_node: ['make'],
            page_type: pageType,
        };


        return this._getResponse(request, response);
    }

    /**
     * Get Brands.
     *
     * @param {Object} request
     * @param {Object} response
     *
     * @returns {Object} response
     */
    async brands(request, response) {
        const pageType = 'Brand';
        this.setPageType(`${pageType}`);
        this.options = {
            page_type: `${pageType}`,
            lookup: `${pageType}`,
            filter: {},
            display_node: [`${pageType}`],
        };

        this.setWidgetsKey(this.getPageType());
        this.setMetasKey(this.getPageType());
        this.setBreadcrumbsKey(this.getPageType());

        return this._getResponse(request, response);
    }

    /**
     * Get Parts.
     *
     * @param {Object} request
     * @param {Object} response
     *
     * @returns {Object} response
     */
    async parts(request, response) {
        this.setPageType('Part');
        this.options = {
            page_type: 'Part',
            lookup: 'Part',
            filter: {},
            display_node: ['Part'],
        };

        this.setWidgetsKey(this.getPageType());
        this.setMetasKey(this.getPageType());
        this.setBreadcrumbsKey(this.getPageType());

        return this._getResponse(request, response);
    }

    /**
     * Aggregate service calls for Directory page.
     *
     * @param {String} domain
     *
     * @return {Array}
     */
    async _aggregated(domain, req) {
        const breadcrumb = this.breadcrumb.setDomain(domain);
        const catalog = this.catalog.setDomain(domain);
        const meta = this.meta.setDomain(domain);
        const vehicles = this.vehicles.setDomain(domain);

        const requestDataAttribute: { [key: string]: string } = {};

        requestDataAttribute.make = this.getMake();
        requestDataAttribute.model = this.getModel();

        const breadcrumbPromise = breadcrumb.getByPage(this.getBreadcrumbsKey(), requestDataAttribute);

        const yearPromise = vehicles.elsYears(req).catch(compositeErrorHandler);

        const listingPromise = catalog.getListingData(this.pageType, req).catch(compositeErrorHandler);

        return [
            yearPromise,
            listingPromise,
            meta.getByPage(this.getMetasKey(), requestDataAttribute, { title: '' }).catch(compositeErrorHandler),
            breadcrumbPromise.catch(compositeErrorHandler),
        ];
    }

    /**
     * Get Response form calls for Directory page.
     *
     * @param {Object} request
     * @param {Object} response
     *
     * @return {Array}
     */
    async _getResponse(request, response) {
        const pageType = this.getPageType();
        const canonicalUri = `/${pageType}s`;

        const domain = this.getDomain(request);
        const result = await Promise.all(this._aggregated(domain, request))
            .then(([
                years,
                listing,
                meta,
                breadcrumbs,
            ]) => Promise.resolve({
                breadcrumbs,
                listing,
                meta,
                pageType: `${this.prefix}${pageType}`,
                years,
                canonicalUri,
            }));

        return response.withData(result);
    }
}
