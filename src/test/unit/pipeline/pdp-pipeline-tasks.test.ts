import tap from 'tap';
import {
    MetaTask,
    BreadcrumbTask,
    ProductDetailsTask,
    VideosTask,
    CustomerQuestionsTask,
    CustomerReviewsTask,
    ArticlesTask,
    StructuredDataTask
} from '../../../utils/shared/tasks/pipeline/pdp/PdpPipelineTasks';
import {
    MockMeta,
    MockBreadcrumb,
    MockVideos,
    MockCustomerQuestions,
    MockCustomerReview,
    MockBlog,
    MockInventory,
    MockProducts,
    MockStructuredData
} from '../mocks/service-mocks';

export async function pdpPipelineTasksUnitTests() {
    const mockParams = {
        domain: 'test.com',
        product: {
            sku: 'TEST123',
            skuTitle: 'Test Product',
            description: 'Test Description',
            isPlBrand: false,
            productAttributes: {},
            Location: ['Test Location']
        },
        pageData: {
            category: 'test-category',
            attributes: {
                brand: { brandName: 'Test Brand' },
                part: { partName: 'Test Part' },
                make: { makeName: 'Test Make' },
                model: { modelName: 'Test Model' },
                year: { year: '2023' },
                sku: { sku: 'TEST123' }
            }
        }
    };

    const mockContext = {};

    tap.test('MetaTask Unit Tests', async (t) => {
        // Create a mock MetaTask that uses our mock service
        class TestableMetaTask extends MetaTask {
            protected initService(ServiceClass: any) {
                return new MockMeta();
            }
        }

        const task = new TestableMetaTask(mockParams);

        t.equal(task.getName(), 'meta', 'MetaTask should return correct name');
        t.equal(task.canExecute({}, {}), true, 'MetaTask should be executable by default');

        const input = { test: 'data' };
        const result = await task.execute(input, mockContext);

        t.ok(result.meta, 'Result should contain meta data');
        t.equal(result.meta.title, 'Test Product', 'Meta title should be from product');
        t.equal(result.meta.description, 'Test Description', 'Meta description should be from product');
        t.ok(result.meta.keywords.includes('Test Brand'), 'Keywords should include brand');
        t.equal(result.test, 'data', 'Original input should be preserved');
    });

    tap.test('BreadcrumbTask Unit Tests', async (t) => {
        class TestableBreadcrumbTask extends BreadcrumbTask {
            protected initService(ServiceClass: any) {
                return new MockBreadcrumb();
            }
        }

        const task = new TestableBreadcrumbTask(mockParams);

        t.equal(task.getName(), 'breadcrumbs', 'BreadcrumbTask should return correct name');

        const input = { test: 'data' };
        const result = await task.execute(input, mockContext);

        t.ok(Array.isArray(result.breadcrumbs), 'Result should contain breadcrumbs array');
        t.equal(result.breadcrumbs[0].name, 'Home', 'First breadcrumb should be Home');
        t.equal(result.breadcrumbs[2].name, 'test-category', 'Last breadcrumb should be category');
        t.equal(result.test, 'data', 'Original input should be preserved');
    });

    tap.test('ProductDetailsTask Unit Tests', async (t) => {
        class TestableProductDetailsTask extends ProductDetailsTask {
            protected initService(ServiceClass: any) {
                if (ServiceClass.name === 'Inventory') {
                    return new MockInventory();
                }
                return new MockProducts();
            }
        }

        const task = new TestableProductDetailsTask(mockParams);

        t.equal(task.getName(), 'productDetails', 'ProductDetailsTask should return correct name');

        const input = { test: 'data' };
        const result = await task.execute(input, mockContext);

        t.ok(result.productDetails, 'Result should contain productDetails');
        t.equal(result.productDetails.sku, 'TEST123', 'Product details should include SKU');
        t.ok(result.productDetails.inventory, 'Product details should include inventory');
        t.ok(Array.isArray(result.kitData), 'Result should contain kitData array');
        t.ok(Array.isArray(result.setKitData), 'Result should contain setKitData array');
        t.ok(Array.isArray(result.upsellProducts), 'Result should contain upsellProducts array');
        t.ok(Array.isArray(result.recommendedProducts), 'Result should contain recommendedProducts array');
    });

    tap.test('VideosTask Unit Tests', async (t) => {
        class TestableVideosTask extends VideosTask {
            protected initService(ServiceClass: any) {
                return new MockVideos();
            }
        }

        const task = new TestableVideosTask(mockParams);

        t.equal(task.getName(), 'videos', 'VideosTask should return correct name');

        const input = { test: 'data' };
        const result = await task.execute(input, mockContext);

        t.ok(Array.isArray(result.videos), 'Result should contain videos array');
        t.equal(result.videos.length, 0, 'Videos should be empty array for compatibility');
        t.equal(result.test, 'data', 'Original input should be preserved');
    });

    tap.test('CustomerQuestionsTask Unit Tests', async (t) => {
        class TestableCustomerQuestionsTask extends CustomerQuestionsTask {
            protected initService(ServiceClass: any) {
                return new MockCustomerQuestions();
            }
        }

        const task = new TestableCustomerQuestionsTask(mockParams);

        t.equal(task.getName(), 'questions', 'CustomerQuestionsTask should return correct name');

        const input = { test: 'data' };
        const result = await task.execute(input, mockContext);

        t.ok(Array.isArray(result.questions), 'Result should contain questions array');
        t.equal(result.test, 'data', 'Original input should be preserved');
    });

    tap.test('CustomerReviewsTask Unit Tests', async (t) => {
        class TestableCustomerReviewsTask extends CustomerReviewsTask {
            protected initService(ServiceClass: any) {
                return new MockCustomerReview();
            }
        }

        const task = new TestableCustomerReviewsTask(mockParams);

        t.equal(task.getName(), 'reviews', 'CustomerReviewsTask should return correct name');

        const input = { test: 'data' };
        const result = await task.execute(input, mockContext);

        t.ok(result.reviews, 'Result should contain reviews object');
        t.ok(Array.isArray(result.reviews.items), 'Reviews should have items array');
        t.equal(typeof result.reviews.average, 'number', 'Reviews should have average rating');
        t.equal(typeof result.reviews.total, 'number', 'Reviews should have total count');
    });

    tap.test('ArticlesTask Unit Tests', async (t) => {
        class TestableArticlesTask extends ArticlesTask {
            protected initService(ServiceClass: any) {
                return new MockBlog();
            }
        }

        const task = new TestableArticlesTask(mockParams);

        t.equal(task.getName(), 'articles', 'ArticlesTask should return correct name');

        const input = { test: 'data' };
        const result = await task.execute(input, mockContext);

        t.ok(Array.isArray(result.articles), 'Result should contain articles array');
        t.equal(result.test, 'data', 'Original input should be preserved');
    });

    tap.test('StructuredDataTask Unit Tests', async (t) => {
        class TestableStructuredDataTask extends StructuredDataTask {
            protected initService(ServiceClass: any) {
                return new MockStructuredData();
            }
        }

        const task = new TestableStructuredDataTask(mockParams);

        t.equal(task.getName(), 'structuredData', 'StructuredDataTask should return correct name');

        // Test canExecute logic
        t.equal(task.canExecute({}, {}), false, 'Should not execute without dependencies');
        t.equal(task.canExecute({ breadcrumbs: [], productDetails: {} }, {}), true, 'Should execute with dependencies');

        const input = {
            test: 'data',
            breadcrumbs: [],
            productDetails: {
                skuTitle: 'Test Product',
                description: 'Test Description',
                brand: 'Test Brand',
                pricing: { regularPrice: '99.99' }
            }
        };
        const result = await task.execute(input, mockContext);

        t.ok(result.structuredData, 'Result should contain structured data');
        t.equal(result.structuredData['@context'], 'https://schema.org', 'Should have schema.org context');
        t.equal(result.structuredData['@type'], 'Product', 'Should be Product type');
        t.equal(result.structuredData.name, 'Test Product', 'Should have correct product name');
    });
}