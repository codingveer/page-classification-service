// Mock utilities for service dependencies

export class MockMeta {
    setDomain(domain: string) {
        return this;
    }

    generateMeta(product: any): any {
        return {
            title: 'Mock Title',
            description: 'Mock Description',
            keywords: 'mock, test, keywords'
        };
    }
}

export class MockBreadcrumb {
    generateBreadcrumbs(pageData: any): any[] {
        return [
            { name: 'Home', link: '/' },
            { name: 'Auto Parts', link: '/auto-parts' },
            { name: 'Mock Category', link: '/category/mock' }
        ];
    }
}

export class MockVideos {
    async getVideoBySku(sku: string): Promise<any[]> {
        return [
            {
                id: 'mock-video-1',
                title: 'Mock Video',
                url: 'https://example.com/video1.mp4'
            }
        ];
    }
}

export class MockCustomerQuestions {
    async getQuestionsBySku(sku: string): Promise<any[]> {
        return [
            {
                id: 'q1',
                question: 'Mock question?',
                answer: 'Mock answer'
            }
        ];
    }
}

export class MockCustomerReview {
    async getReviewsBySku(sku: string): Promise<any> {
        return {
            items: [
                {
                    id: 'r1',
                    rating: 5,
                    review: 'Great product!'
                }
            ],
            average: 4.5,
            total: 10
        };
    }
}

export class MockBlog {
    async getArticlesByProduct(product: any): Promise<any[]> {
        return [
            {
                id: 'a1',
                title: 'Mock Article',
                content: 'Mock content'
            }
        ];
    }
}

export class MockInventory {
    async getInventoryBySku(sku: string): Promise<any> {
        return {
            isOutOfStock: false,
            quantity: 10,
            availability: 'In Stock'
        };
    }
}

export class MockProducts {
    async getRelatedProducts(sku: string): Promise<any> {
        return {
            kits: [],
            sets: [],
            upsells: [],
            recommended: []
        };
    }
}

export class MockStructuredData {
    generateStructuredData(input: any): any {
        return {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: 'Mock Product',
            description: 'Mock Description'
        };
    }
}