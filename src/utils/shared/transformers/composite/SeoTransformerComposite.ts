import { _ } from 'lodash';
import { CompositeTransformer } from '../base/BaseTransformer';
import { SeoArticleTransformer } from '../specialized/SeoArticleTransformer';
import { SeoCategoryTransformer } from '../specialized/SeoCategoryTransformer';
import { SeoYearTransformer } from '../specialized/SeoYearTransformer';
import { SeoProductTransformer } from '../specialized/SeoProductTransformer';
import { SeoUrlTransformer } from '../specialized/SeoUrlTransformer';
import { SeoSearchTransformer } from '../specialized/SeoSearchTransformer';
import { SeoHomeTransformer } from '../specialized/SeoHomeTransformer';
import Formatter from '../../core/library/seo/url/formatter';
import PageTransformer from '../PageTransformer';
import ArticleTransformer from '../ArticleTransformer';

/**
 * Composite SeoTransformer that maintains backward compatibility
 * while using specialized transformers internally
 */
export class SeoTransformerComposite {
    private articleTransformer: SeoArticleTransformer;
    private categoryTransformer: SeoCategoryTransformer;
    private yearTransformer: SeoYearTransformer;
    private productTransformer: SeoProductTransformer;
    private urlTransformer: SeoUrlTransformer;
    private searchTransformer: SeoSearchTransformer;
    private homeTransformer: SeoHomeTransformer;

    // Legacy dependencies for backward compatibility
    formatter: Formatter;
    pageTransformer: PageTransformer;
    articleTransformer_legacy: ArticleTransformer;

    constructor() {
        // Initialize specialized transformers
        this.articleTransformer = new SeoArticleTransformer();
        this.categoryTransformer = new SeoCategoryTransformer();
        this.yearTransformer = new SeoYearTransformer();
        this.productTransformer = new SeoProductTransformer();
        this.urlTransformer = new SeoUrlTransformer();
        this.searchTransformer = new SeoSearchTransformer();
        this.homeTransformer = new SeoHomeTransformer();

        // Legacy dependencies
        this.formatter = new Formatter();
        this.pageTransformer = new PageTransformer();
        this.articleTransformer_legacy = new ArticleTransformer();
    }

    /**
     * Set domain for all transformers
     */
    setDomain(domain: string): this {
        this.categoryTransformer.setDomain(domain);
        this.productTransformer.setDomain(domain);
        this.homeTransformer.setDomain(domain);
        this.articleTransformer.setDomain(domain);
        return this;
    }

    // ========== Article Methods ==========
    article(makes: any): any[] {
        return this.articleTransformer.article(makes);
    }

    getArticleData(results: any): any {
        return this.articleTransformer.getArticleData(results);
    }

    getContents(results: any): any {
        return this.articleTransformer.getContents(results);
    }

    transformDocumentPage(results: any): any {
        return this.articleTransformer.transformDocumentPage(results);
    }

    getBrandPart(results: any[]): any[] {
        return this.articleTransformer.getBrandPart(results);
    }

    // ========== Category Methods ==========
    categoryProducts(results: any): any {
        return this.categoryTransformer.categoryProducts(results);
    }

    getCategories(results: any): any {
        return this.categoryTransformer.getCategories(results);
    }

    _transformCategoryProducts(collection: any, domain?: string): any {
        return this.categoryTransformer.transformCategoryProducts(collection, domain);
    }

    _transformCategories(collection: any[]): any[] {
        return this.categoryTransformer.transformCategories(collection);
    }

    _transformProducts(collection: any, domain?: string): any {
        return this.productTransformer.transformProducts(collection, domain);
    }

    // ========== Year Methods ==========
    getSeoYear(results: any, queryAttr: any, vehicleParams: any): any[] {
        return this.yearTransformer.getSeoYear(results, queryAttr, vehicleParams);
    }

    getAllSeoYears(collection: any[] = [], products: any[] = [], uri: string = ''): any[] {
        return this.yearTransformer.getAllSeoYears(collection, products, uri);
    }

    transformShopByYears(years: any[] = [], make: string = '', model: string = ''): any[] {
        return this.yearTransformer.transformShopByYears(years, make, model);
    }

    formatSeoYears(years: any[] = [], uri: string = ''): any[] {
        return this.yearTransformer.formatSeoYears(years, uri);
    }

    _getBetween(from: string | number = 0, to: string | number = 0): string[] {
        // Delegate to year transformer's private method through a public interface
        return this.yearTransformer.transform({
            type: 'range',
            from,
            to
        }) as string[];
    }

    // ========== Product Methods ==========
    _transformItems(items: any[], attributes: any, domain: string): any[] {
        return this.productTransformer.transformItems(items, attributes, domain);
    }

    _transformAttributes(attributes: any): any[] {
        return this.productTransformer.transformAttributes(attributes);
    }

    _transformFitNotes(fitments: any[], note?: string): any[] {
        return this.productTransformer.transformFitNotes(fitments, note);
    }

    // ========== URL Methods ==========
    _transformBreadcrumbs(breadcrumbs: any[]): any[] {
        return this.urlTransformer.transformBreadcrumbs(breadcrumbs);
    }

    _transformPagination(metaInfo: any): any {
        return this.urlTransformer.transformPagination(metaInfo);
    }

    transformShopByModels(shopByModels: any[], featuredModels: any[]): any[] {
        return this.urlTransformer.transformShopByModels(shopByModels, featuredModels);
    }

    // ========== Search Methods ==========
    search(results: any): any {
        return this.searchTransformer.search(results);
    }

    _transformRefinements(refinements: any): any {
        return this.searchTransformer.transformRefinements(refinements);
    }

    getRefinedData(data: any): any[] {
        return this.searchTransformer.getRefinedData(data);
    }

    // ========== Home Methods ==========
    transformHomeStaticData(results: any, domain: string): any {
        return this.homeTransformer.transformHomeStaticData(results, domain);
    }

    _getFeaturedModels(pageType: any, topMakeModels: any[] = [], part: any = null): any[] {
        return this.homeTransformer.getFeaturedModels(pageType, topMakeModels, part);
    }

    // ========== Legacy Compatibility Methods ==========
    _transform(collection: any, key: string): any[] {
        return this.articleTransformer.article({ [key]: collection });
    }
}