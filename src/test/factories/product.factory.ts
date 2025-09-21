/**
 * Product Factory for Test Data Generation
 * Provides consistent, realistic test data for product entities
 */

export interface ProductTestData {
    sku: string;
    skuTitle: string;
    description: string;
    brand?: string;
    part?: string;
    make?: string;
    model?: string;
    year?: string | number;
    pricing?: {
        regularPrice: number;
        salePrice?: number;
        msrp?: number;
    };
    inventory?: {
        isOutOfStock: boolean;
        quantity: number;
        availability: string;
    };
    images?: Array<{
        img: string;
        thumbnail: string;
        public_id: string;
    }>;
    videos?: Array<{
        public_id: string;
        thumbnail: string;
        source: string;
    }>;
    attributes?: Record<string, any>;
    Location?: string[];
    isPlBrand?: boolean;
    productAttributes?: Record<string, any>;
}

export interface PageDataTestData {
    category?: string;
    attributes?: {
        brand?: { brandName: string };
        part?: { partName: string };
        make?: { makeName: string };
        model?: { modelName: string };
        year?: { year: string | number };
        sku?: { sku: string };
    };
}

export class ProductFactory {
    private static counter = 0;

    static createProduct(overrides: Partial<ProductTestData> = {}): ProductTestData {
        const id = ++this.counter;

        return {
            sku: `TEST-SKU-${id.toString().padStart(3, '0')}`,
            skuTitle: `Test Product ${id}`,
            description: `This is a test product description for product ${id}`,
            brand: 'Test Brand',
            part: 'Test Part',
            make: 'Test Make',
            model: 'Test Model',
            year: 2023,
            pricing: {
                regularPrice: 99.99 + (id * 10),
                salePrice: 89.99 + (id * 10),
                msrp: 119.99 + (id * 10),
            },
            inventory: {
                isOutOfStock: false,
                quantity: 10 + id,
                availability: 'In Stock'
            },
            images: [
                {
                    img: `https://example.com/images/test-product-${id}.jpg`,
                    thumbnail: `https://example.com/images/test-product-${id}-thumb.jpg`,
                    public_id: `test-product-${id}`
                }
            ],
            videos: [],
            attributes: {},
            Location: ['Test Location'],
            isPlBrand: false,
            productAttributes: {},
            ...overrides
        };
    }

    static createPageData(overrides: Partial<PageDataTestData> = {}): PageDataTestData {
        const id = ++this.counter;

        return {
            category: 'test-category',
            attributes: {
                brand: { brandName: 'Test Brand' },
                part: { partName: 'Test Part' },
                make: { makeName: 'Test Make' },
                model: { modelName: 'Test Model' },
                year: { year: 2023 },
                sku: { sku: `TEST-SKU-${id.toString().padStart(3, '0')}` }
            },
            ...overrides
        };
    }

    static createCarPartsProduct(overrides: Partial<ProductTestData> = {}): ProductTestData {
        return this.createProduct({
            brand: 'ACDelco',
            part: 'Brake Pad',
            make: 'Chevrolet',
            model: 'Silverado',
            year: 2020,
            pricing: {
                regularPrice: 89.99,
                salePrice: 79.99,
                msrp: 109.99,
            },
            skuTitle: 'ACDelco Professional Brake Pad Set',
            description: 'Premium brake pad set for Chevrolet Silverado 2020',
            ...overrides
        });
    }

    static createOutOfStockProduct(overrides: Partial<ProductTestData> = {}): ProductTestData {
        return this.createProduct({
            inventory: {
                isOutOfStock: true,
                quantity: 0,
                availability: 'Out of Stock'
            },
            ...overrides
        });
    }

    static createPrivateLabelProduct(overrides: Partial<ProductTestData> = {}): ProductTestData {
        return this.createProduct({
            isPlBrand: true,
            brand: 'AutoPartsWarehouse',
            skuTitle: 'AutoPartsWarehouse Premium Brake Pad',
            ...overrides
        });
    }

    static createProductWithVideos(overrides: Partial<ProductTestData> = {}): ProductTestData {
        const product = this.createProduct(overrides);

        return {
            ...product,
            videos: [
                {
                    public_id: 'test-video-1',
                    thumbnail: 'https://img.youtube.com/vi/test-video-1/default.jpg',
                    source: 'youtube'
                },
                {
                    public_id: 'test-video-2',
                    thumbnail: 'https://img.youtube.com/vi/test-video-2/default.jpg',
                    source: 'youtube'
                }
            ]
        };
    }

    static createBulkProducts(count: number, baseOverrides: Partial<ProductTestData> = {}): ProductTestData[] {
        return Array.from({ length: count }, (_, index) =>
            this.createProduct({
                ...baseOverrides,
                sku: `BULK-SKU-${(index + 1).toString().padStart(3, '0')}`,
                skuTitle: `Bulk Product ${index + 1}`,
            })
        );
    }

    static reset(): void {
        this.counter = 0;
    }
}