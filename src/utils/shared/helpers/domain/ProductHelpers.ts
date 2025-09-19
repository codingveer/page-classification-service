import { seoEncode } from '../../seoEncode';
import { encode, getStaticSavingAmount, getUpdatedPricing } from '../../core/helpers';
import { Vehicle } from '../../../../modules/products/products.type';
import CONSTANTS from '../../configs/services/constant';
import stkProducts from '../../../helpers/stkProducts';
import stkVariants from '../../../helpers/stkVariants';

/**
 * Product-related helper functions
 */
export class ProductHelpers {

    /**
     * Format product URI for SEO
     */
    static formatProductUri(brand: string, part: string, sku: string): string {
        return `/${seoEncode(part)}/${seoEncode(brand)}/${sku.toLowerCase()}`;
    }

    /**
     * Get product image URL
     */
    static getImageUrl(sku: string): string {
        return `${CONSTANTS.IMAGE_URL}${sku.toLowerCase()}_1.jpg`;
    }

    /**
     * Get product pricing information
     */
    static getProductPricing(product: any): any {
        return {
            regularPrice: product.regular_price || 0,
            listPrice: product.list_price || 0,
            salePrice: product.sale_price || 0,
            corePrice: product.core_price || 0,
            shipping: product.shipping || 0,
            handling: product.handling || 0,
            specialPrice: product.special_price || 0,
            saveAmount: product.save_amount || 0,
            savePercent: product.save_percent || 0,
        };
    }

    /**
     * Generate SKU title based on product and vehicle information
     */
    static getSkuTitle(product: any, vehicle?: Vehicle, fitNotes?: any[]): string {
        let title = product.sku_title || product.description || '';

        if (vehicle && fitNotes?.length) {
            const vehicleInfo = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
            title = `${vehicleInfo} ${title}`.trim();
        }

        return title;
    }

    /**
     * Extract set/kit product IDs
     */
    static getSetKitProductIds(product: any): string[] {
        if (!product.setKitProductIds) {
            return [];
        }

        try {
            return Array.isArray(product.setKitProductIds)
                ? product.setKitProductIds
                : JSON.parse(product.setKitProductIds);
        } catch (error) {
            console.error('Error parsing setKitProductIds:', error);
            return [];
        }
    }

    /**
     * Extract tools information
     */
    static getTools(tools: any): any[] {
        if (!tools) {
            return [];
        }

        try {
            return Array.isArray(tools) ? tools : JSON.parse(tools);
        } catch (error) {
            console.error('Error parsing tools:', error);
            return [];
        }
    }

    /**
     * Update products with realtime pricing
     */
    static updateProductsRealtimePricing(
        products: any[],
        realtimePricings: any[] = [],
        query: any,
        pageData: any
    ): any[] {
        return products.map(product => {
            const realtimePrice = realtimePricings[product.p_id];
            const existingPricingModel = getUpdatedPricing(product.pricing, realtimePrice);

            let updatedPriceStk = getStaticSavingAmount(
                existingPricingModel,
                product,
                query?.stk,
                stkProducts,
                stkVariants,
            );

            if (!pageData?.externalCall) {
                updatedPriceStk = this.toSnakeCaseString(updatedPriceStk);
            }

            return {
                ...product,
                pricing: updatedPriceStk,
            };
        });
    }

    /**
     * Check if product is a kit
     */
    static isKitProduct(product: any): boolean {
        return !!(product.isKit || product.kitType || product.setKitProductIds?.length);
    }

    /**
     * Check if product is universal fit
     */
    static isUniversalProduct(product: any): boolean {
        return !!product.universal || product.isUniversal;
    }

    /**
     * Get product category hierarchy
     */
    static getProductCategoryHierarchy(product: any): {
        topLevel: string;
        category: string;
        subCategory: string;
    } {
        return {
            topLevel: product.topLevelCategory?.[0] || product.wpn_ptl_name || '',
            category: product.category || product.wpn_cat_name || '',
            subCategory: product.subCategory || product.wpn_scat_name || '',
        };
    }

    /**
     * Extract product brand information
     */
    static getProductBrand(product: any): {
        name: string;
        isPrivateLabel: boolean;
        isPlBrand: boolean;
    } {
        return {
            name: product.brand || '',
            isPrivateLabel: !!product.isPlBrand,
            isPlBrand: !!product.isPlBrand,
        };
    }

    /**
     * Get product availability status
     */
    static getProductAvailability(product: any): {
        isAvailable: boolean;
        isBackorder: boolean;
        isDiscontinued: boolean;
        stockQuantity: number;
    } {
        return {
            isAvailable: product.status === 'available' || product.availability === 'instock',
            isBackorder: product.status === 'backorder',
            isDiscontinued: product.status === 'discontinued',
            stockQuantity: parseInt(product.stock_quantity || '0', 10),
        };
    }

    /**
     * Convert object keys to snake_case string format
     */
    private static toSnakeCaseString(obj: any): any {
        if (!obj || typeof obj !== 'object') {
            return obj;
        }

        const result = {};
        for (const [key, value] of Object.entries(obj)) {
            const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
            result[snakeKey] = value;
        }

        return result;
    }

    /**
     * Clean and validate product data
     */
    static sanitizeProduct(product: any): any {
        const sanitized = { ...product };

        // Remove sensitive or unnecessary fields
        delete sanitized.internal_notes;
        delete sanitized.vendor_cost;
        delete sanitized.margin;
        delete sanitized.wholesale_price;

        // Ensure required fields have default values
        sanitized.sku = sanitized.sku || '';
        sanitized.description = sanitized.description || '';
        sanitized.brand = sanitized.brand || '';
        sanitized.part = sanitized.part || '';

        // Convert numeric fields
        sanitized.regular_price = parseFloat(sanitized.regular_price || '0');
        sanitized.list_price = parseFloat(sanitized.list_price || '0');
        sanitized.shipping = parseFloat(sanitized.shipping || '0');

        // Convert boolean fields
        sanitized.isKit = !!sanitized.isKit;
        sanitized.universal = !!sanitized.universal;
        sanitized.isPlBrand = !!sanitized.isPlBrand;

        return sanitized;
    }
}