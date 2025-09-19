/**
 * Base Transformer Interface
 * Defines the contract for all transformer implementations
 */
export interface ITransformer<TInput = any, TOutput = any> {
    transform(input: TInput): TOutput | Promise<TOutput>;
}

/**
 * Transformer with domain context
 */
export interface IDomainTransformer<TInput = any, TOutput = any> extends ITransformer<TInput, TOutput> {
    setDomain(domain: string): this;
}

/**
 * Composite transformer that can chain multiple transformers
 */
export interface ICompositeTransformer<TInput = any, TOutput = any> extends ITransformer<TInput, TOutput> {
    addTransformer(transformer: ITransformer): this;
    removeTransformer(transformer: ITransformer): this;
}

/**
 * Transformer with validation capabilities
 */
export interface IValidatingTransformer<TInput = any, TOutput = any> extends ITransformer<TInput, TOutput> {
    validate(input: TInput): boolean;
}

/**
 * Category-specific transformer interface
 */
export interface ICategoryTransformer extends IDomainTransformer {
    transformCategories(categories: any[]): any[];
    transformCategoryProducts(collection: any, domain?: string): any;
}

/**
 * Year/Date-related transformer interface
 */
export interface IYearTransformer extends ITransformer {
    getSeoYear(results: any, queryAttr: any, vehicleParams: any): any[];
    getAllSeoYears(collection: any[], products: any[], uri: string): any[];
    formatSeoYears(years: any[], uri: string): any[];
    transformShopByYears(years: any[], make: string, model: string): any[];
}

/**
 * Product-specific transformer interface
 */
export interface IProductTransformer extends IDomainTransformer {
    transformProducts(collection: any, domain?: string): any;
    transformItems(items: any[], attributes: any, domain: string): any[];
    transformAttributes(attributes: any): any[];
    transformFitNotes(fitments: any[], note?: string): any[];
}

/**
 * Article/Content transformer interface
 */
export interface IArticleTransformer extends IDomainTransformer {
    article(makes: any): any[];
    transformDocumentPage(results: any): any;
    getArticleData(results: any): any;
    getContents(results: any): any;
}

/**
 * Search/Refinement transformer interface
 */
export interface ISearchTransformer extends ITransformer {
    search(results: any): any;
    transformRefinements(refinements: any): any;
    getRefinedData(data: any): any[];
}

/**
 * Home page transformer interface
 */
export interface IHomeTransformer extends IDomainTransformer {
    transformHomeStaticData(results: any, domain: string): any;
}

/**
 * URL/Link transformer interface
 */
export interface IUrlTransformer extends ITransformer {
    transformBreadcrumbs(breadcrumbs: any[]): any[];
    transformPagination(metaInfo: any): any;
}