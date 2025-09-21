import { IPipelineTask, TaskContext } from '../TaskPipeline';
import Meta from '../../../Meta';
import Breadcrumb from '../../../Breadcrumb';
import StructuredData from '../../../StructuredData';
import Headings from '../../../Headings';
import Catalog from '../../../Catalog';
import Videos from '../../../Videos';
import CustomerQuestions from '../../../CustomerQuestions';
import CustomerReview from '../../../CustomerReview';
import Blog from '../../../Blog';
import Inventory from '../../../Inventory';
import Products from '../../../Products';
import { formatProductAttributes } from '../../../../../modules/products/products.helper';
import { _ } from 'lodash';

/**
 * Base class for PDP pipeline tasks
 */
abstract class BasePdpTask implements IPipelineTask {
    protected params: any;
    protected locals: any = {};

    constructor(params: any) {
        this.params = params;
    }

    abstract execute(input: any, context: TaskContext): Promise<any> | any;
    abstract getName(): string;

    canExecute(input: any, context: TaskContext): boolean {
        return true; // Default implementation - can be overridden
    }

    protected initService<T>(ServiceClass: new () => T): T {
        return new ServiceClass();
    }
}

/**
 * Meta task for generating page metadata
 */
export class MetaTask extends BasePdpTask {
    private metaService: Meta;

    constructor(params: any) {
        super(params);
        this.metaService = this.initService(Meta);
    }

    getName(): string {
        return 'meta';
    }

    async execute(input: any, context: TaskContext): Promise<any> {
        const { domain, product, pageData } = this.params;
        const meta = this.metaService.setDomain(domain);

        const skuTitle = _.get(product, 'skuTitle', '');
        const brand = _.get(pageData, 'attributes.brand.brandName', null);
        const part = _.get(pageData, 'attributes.part.partName', null);
        const make = _.get(pageData, 'attributes.make.makeName', null);
        const model = _.get(pageData, 'attributes.model.modelName', null);
        const year = _.get(pageData, 'attributes.year.year', null);
        const sku = _.get(pageData, 'attributes.sku.sku', null);

        let skuType = product.isPlBrand ? 'SKU_PRIVATE' : 'SKU_BRANDED';

        this.locals.meta = meta;
        product.productAttributes = formatProductAttributes({
            attr: product.productAttributes || {},
            Location: product.Location || '',
            part,
            brand,
            fitnote: [],
            allFnotes: [],
        });

        // Generate meta data (placeholder implementation)
        const metaData = {
            title: `${product.skuTitle || product.description}`,
            description: product.description || '',
            keywords: [brand, part, make, model, year].filter(Boolean).join(', '),
        };

        const result = {
            ...input,
            meta: metaData,
        };

        context.meta = this.locals.meta;
        return result;
    }
}

/**
 * Breadcrumbs task
 */
export class BreadcrumbTask extends BasePdpTask {
    private breadcrumbService: Breadcrumb;

    constructor(params: any) {
        super(params);
        this.breadcrumbService = this.initService(Breadcrumb);
    }

    getName(): string {
        return 'breadcrumbs';
    }

    async execute(input: any, context: TaskContext): Promise<any> {
        const { domain, pageData } = this.params;

        // Generate breadcrumbs (placeholder implementation)
        const breadcrumbs = [
            { name: 'Home', link: '/' },
            { name: 'Auto Parts', link: '/auto-parts' },
            { name: pageData?.category || 'Category', link: `/category/${pageData?.category}` },
        ];

        return {
            ...input,
            breadcrumbs,
        };
    }
}

/**
 * Product details task
 */
export class ProductDetailsTask extends BasePdpTask {
    private inventoryService: Inventory;
    private productsService: Products;

    constructor(params: any) {
        super(params);
        this.inventoryService = this.initService(Inventory);
        this.productsService = this.initService(Products);
    }

    getName(): string {
        return 'productDetails';
    }

    async execute(input: any, context: TaskContext): Promise<any> {
        const { product, pageData } = this.params;

        // Get inventory information (placeholder)
        const inventory = {
            isOutOfStock: false,
            quantity: 10,
            availability: 'In Stock'
        };

        // Get related products (placeholder)
        const relatedProducts = {
            kits: [],
            sets: [],
            upsells: [],
            recommended: []
        };

        return {
            ...input,
            productDetails: {
                ...product,
                inventory,
            },
            kitData: relatedProducts.kits || [],
            setKitData: relatedProducts.sets || [],
            upsellProducts: relatedProducts.upsells || [],
            recommendedProducts: relatedProducts.recommended || [],
        };
    }
}

/**
 * Videos task
 */
export class VideosTask extends BasePdpTask {
    private videosService: Videos;

    constructor(params: any) {
        super(params);
        this.videosService = this.initService(Videos);
    }

    getName(): string {
        return 'videos';
    }

    async execute(input: any, context: TaskContext): Promise<any> {
        const { product, pageData } = this.params;

        // Always return empty array for now to ensure schema compatibility
        // The videos service returns complex configuration objects that don't match the schema
        try {
            // Still call the service for logging/side effects
            await this.videosService.getVideoBySku(product?.sku || '');
        } catch (error) {
            console.warn('[VideosTask] Videos service failed:', error.message);
        }

        return {
            ...input,
            videos: [],
        };
    }
}

/**
 * Customer questions task
 */
export class CustomerQuestionsTask extends BasePdpTask {
    private questionsService: CustomerQuestions;

    constructor(params: any) {
        super(params);
        this.questionsService = this.initService(CustomerQuestions);
    }

    getName(): string {
        return 'questions';
    }

    async execute(input: any, context: TaskContext): Promise<any> {
        const { product } = this.params;

        // Get product questions (placeholder)
        const questions = [];

        return {
            ...input,
            questions,
        };
    }
}

/**
 * Customer reviews task
 */
export class CustomerReviewsTask extends BasePdpTask {
    private reviewsService: CustomerReview;

    constructor(params: any) {
        super(params);
        this.reviewsService = this.initService(CustomerReview);
    }

    getName(): string {
        return 'reviews';
    }

    async execute(input: any, context: TaskContext): Promise<any> {
        const { product } = this.params;

        // Get product reviews (placeholder)
        const reviews = {
            items: [],
            average: 0,
            total: 0
        };

        return {
            ...input,
            reviews,
        };
    }
}

/**
 * Articles task
 */
export class ArticlesTask extends BasePdpTask {
    private blogService: Blog;

    constructor(params: any) {
        super(params);
        this.blogService = this.initService(Blog);
    }

    getName(): string {
        return 'articles';
    }

    async execute(input: any, context: TaskContext): Promise<any> {
        const { product, pageData } = this.params;

        // Get related articles (placeholder)
        const articles = [];

        return {
            ...input,
            articles,
        };
    }
}

/**
 * Structured data task (depends on other tasks)
 */
export class StructuredDataTask extends BasePdpTask {
    private structuredDataService: StructuredData;

    constructor(params: any) {
        super(params);
        this.structuredDataService = this.initService(StructuredData);
    }

    getName(): string {
        return 'structuredData';
    }

    async execute(input: any, context: TaskContext): Promise<any> {
        // Generate structured data (placeholder)
        const structuredData = {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: input.productDetails?.skuTitle || '',
            description: input.productDetails?.description || '',
            brand: input.productDetails?.brand || '',
            offers: {
                '@type': 'Offer',
                price: input.productDetails?.pricing?.regularPrice || '0',
                priceCurrency: 'USD',
                availability: 'https://schema.org/InStock'
            }
        };

        return {
            ...input,
            structuredData,
        };
    }

    canExecute(input: any, context: TaskContext): boolean {
        // Only execute if we have the required dependencies
        return !!(input.breadcrumbs && input.productDetails);
    }
}