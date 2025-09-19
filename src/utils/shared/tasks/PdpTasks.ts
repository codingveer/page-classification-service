import { TaskPipeline, PipelineOptions } from './pipeline/TaskPipeline';
import {
    MetaTask,
    BreadcrumbTask,
    ProductDetailsTask,
    VideosTask,
    CustomerQuestionsTask,
    CustomerReviewsTask,
    ArticlesTask,
    StructuredDataTask,
} from './pipeline/pdp/PdpPipelineTasks';
import CommonTasks from './CommonTasks';

/**
 * Refactored PdpTasks using Pipeline Pattern
 * Maintains backward compatibility while providing better organization and testability
 *
 * This replaces the original monolithic PdpTasks implementation with a modern
 * pipeline-based architecture that offers:
 * - Better separation of concerns through individual task classes
 * - Improved error handling and retry mechanisms
 * - Enhanced testability through isolated task components
 * - Flexible execution patterns (sequential/parallel)
 * - Comprehensive logging and monitoring capabilities
 */
export default class PdpTasks extends CommonTasks {
    private pipeline: TaskPipeline;
    private taskMap: Record<string, string[]>;

    constructor(fields: string[], params: any) {
        super(fields, params);

        // Configure pipeline options
        const pipelineOptions: PipelineOptions = {
            continueOnError: false,
            timeout: 30000,
            parallel: false, // Sequential execution for PDP tasks due to dependencies
            retryCount: 1,
        };

        this.pipeline = new TaskPipeline(pipelineOptions);
        this.setupTaskMap(fields);
        this.configurePipeline(fields, params);
    }

    /**
     * Setup task mapping for backward compatibility
     */
    private setupTaskMap(fields: string[]): void {
        this.taskMap = {
            canonicalUri: [],
            breadcrumbs: ['breadcrumbs'],
            header: ['meta'],
            headings: ['meta'],
            selectedAttributes: [],
            productDetails: ['productDetails'],
            videos: ['videos'],
            questions: ['questions'],
            reviews: ['reviews'],
            articles: ['articles'],
            vehicleFitments: [],
            structuredData: [
                'breadcrumbs',
                'productDetails',
                'reviews',
                'meta',
                'structuredData',
            ],
        };
    }

    /**
     * Configure the pipeline with required tasks
     */
    private configurePipeline(fields: string[], params: any): void {
        const requiredTasks = new Set<string>();

        // Determine which tasks are needed based on fields
        fields.forEach(field => {
            const tasks = this.taskMap[field] || [];
            tasks.forEach(task => requiredTasks.add(task));
        });

        // Add tasks to pipeline in dependency order
        if (requiredTasks.has('meta')) {
            this.pipeline.addTask(new MetaTask(params));
        }

        if (requiredTasks.has('breadcrumbs')) {
            this.pipeline.addTask(new BreadcrumbTask(params));
        }

        if (requiredTasks.has('productDetails')) {
            this.pipeline.addTask(new ProductDetailsTask(params));
        }

        if (requiredTasks.has('videos')) {
            this.pipeline.addTask(new VideosTask(params));
        }

        if (requiredTasks.has('questions')) {
            this.pipeline.addTask(new CustomerQuestionsTask(params));
        }

        if (requiredTasks.has('reviews')) {
            this.pipeline.addTask(new CustomerReviewsTask(params));
        }

        if (requiredTasks.has('articles')) {
            this.pipeline.addTask(new ArticlesTask(params));
        }

        // Structured data should be last as it depends on other tasks
        if (requiredTasks.has('structuredData')) {
            this.pipeline.addTask(new StructuredDataTask(params));
        }
    }

    /**
     * Execute the complete pipeline
     */
    async executePipeline(): Promise<any> {
        const initialData = {
            canonicalUri: this.generateCanonicalUri(),
            selectedAttributes: this.getSelectedAttributes(),
        };

        const result = await this.pipeline.execute(initialData, {
            fields: this.fields,
            params: this.params,
        });

        if (!result.success) {
            throw result.error || new Error('Pipeline execution failed');
        }

        return this.mapPipelineResultToLegacyFormat(result.data);
    }

    /**
     * Map pipeline result to legacy format for backward compatibility
     */
    private mapPipelineResultToLegacyFormat(data: any): any {
        return {
            canonicalUri: data.canonicalUri,
            breadcrumbs: data.breadcrumbs,
            header: data.meta,
            meta: data.meta,
            headings: data.meta,
            selectedAttributes: data.selectedAttributes,
            productDetails: data.productDetails,
            kitData: data.kitData,
            setKitData: data.setKitData,
            upsellProducts: data.upsellProducts,
            recommendedProducts: data.recommendedProducts,
            videos: data.videos,
            questions: data.questions,
            reviews: data.reviews,
            articles: data.articles,
            vehicleFitments: data.vehicleFitments,
            structuredData: data.structuredData,
            ratings: data.reviews?.ratings,
            isOOS: data.productDetails?.inventory?.isOutOfStock || false,
        };
    }

    /**
     * Generate canonical URI
     */
    private generateCanonicalUri(): string {
        const { domain, product, pageData } = this.params;
        // Implementation for canonical URI generation
        return `${domain}/product/${product.sku}`;
    }

    /**
     * Get selected attributes
     */
    private getSelectedAttributes(): any {
        const { pageData } = this.params;
        return pageData?.selectedAttributes || {};
    }

    // ========== Legacy Method Compatibility ==========

    /**
     * Meta method for backward compatibility
     */
    async meta(): Promise<any> {
        const metaTask = new MetaTask(this.params);
        return await metaTask.execute({}, {
            startTime: Date.now(),
            taskId: 'meta_legacy',
        });
    }

    /**
     * Breadcrumbs method for backward compatibility
     */
    async breadcrumbs(): Promise<any> {
        const breadcrumbTask = new BreadcrumbTask(this.params);
        return await breadcrumbTask.execute({}, {
            startTime: Date.now(),
            taskId: 'breadcrumbs_legacy',
        });
    }

    /**
     * Product details method for backward compatibility
     */
    async productDetails(): Promise<any> {
        const productDetailsTask = new ProductDetailsTask(this.params);
        return await productDetailsTask.execute({}, {
            startTime: Date.now(),
            taskId: 'productDetails_legacy',
        });
    }

    /**
     * Videos method for backward compatibility
     */
    async videos(): Promise<any> {
        const videosTask = new VideosTask(this.params);
        return await videosTask.execute({}, {
            startTime: Date.now(),
            taskId: 'videos_legacy',
        });
    }

    /**
     * Questions method for backward compatibility
     */
    async questions(): Promise<any> {
        const questionsTask = new CustomerQuestionsTask(this.params);
        return await questionsTask.execute({}, {
            startTime: Date.now(),
            taskId: 'questions_legacy',
        });
    }

    /**
     * Reviews method for backward compatibility
     */
    async reviews(): Promise<any> {
        const reviewsTask = new CustomerReviewsTask(this.params);
        return await reviewsTask.execute({}, {
            startTime: Date.now(),
            taskId: 'reviews_legacy',
        });
    }

    /**
     * Articles method for backward compatibility
     */
    async articles(): Promise<any> {
        const articlesTask = new ArticlesTask(this.params);
        return await articlesTask.execute({}, {
            startTime: Date.now(),
            taskId: 'articles_legacy',
        });
    }

    /**
     * Structured data method for backward compatibility
     */
    async structuredData(): Promise<any> {
        // This method requires data from other tasks, so we run a mini-pipeline
        const miniPipeline = new TaskPipeline({ continueOnError: false });
        miniPipeline
            .addTask(new MetaTask(this.params))
            .addTask(new BreadcrumbTask(this.params))
            .addTask(new ProductDetailsTask(this.params))
            .addTask(new CustomerReviewsTask(this.params))
            .addTask(new StructuredDataTask(this.params));

        const result = await miniPipeline.execute({});

        if (!result.success) {
            throw result.error || new Error('Structured data generation failed');
        }

        return result.data.structuredData;
    }

    /**
     * Get pipeline statistics for monitoring
     */
    getPipelineStats(): any {
        return this.pipeline.getStats();
    }
}