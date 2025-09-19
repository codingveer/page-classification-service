/**
 * Pricing-related helper functions
 */
export class PricingHelpers {

    /**
     * Format currency value to two decimal places
     */
    static formatCurrency(value: any): string {
        const numValue = parseFloat(value) || 0;
        return numValue.toFixed(2);
    }

    /**
     * Calculate save amount and percentage
     */
    static calculateSavings(regularPrice: number, salePrice: number): {
        saveAmount: number;
        savePercent: number;
    } {
        if (!regularPrice || regularPrice <= salePrice) {
            return { saveAmount: 0, savePercent: 0 };
        }

        const saveAmount = regularPrice - salePrice;
        const savePercent = (saveAmount / regularPrice) * 100;

        return {
            saveAmount: Math.round(saveAmount * 100) / 100,
            savePercent: Math.round(savePercent * 100) / 100,
        };
    }

    /**
     * Get the effective selling price (considering sales, specials, etc.)
     */
    static getEffectivePrice(pricing: any): number {
        if (pricing.specialPrice && pricing.specialPrice > 0) {
            return parseFloat(pricing.specialPrice);
        }

        if (pricing.salePrice && pricing.salePrice > 0) {
            return parseFloat(pricing.salePrice);
        }

        return parseFloat(pricing.regularPrice) || 0;
    }

    /**
     * Calculate total price including shipping and handling
     */
    static getTotalPrice(pricing: any): number {
        const effectivePrice = this.getEffectivePrice(pricing);
        const shipping = parseFloat(pricing.shipping) || 0;
        const handling = parseFloat(pricing.handling) || 0;
        const corePrice = parseFloat(pricing.corePrice) || 0;

        return effectivePrice + shipping + handling + corePrice;
    }

    /**
     * Check if product is on sale
     */
    static isOnSale(pricing: any): boolean {
        const regularPrice = parseFloat(pricing.regularPrice) || 0;
        const effectivePrice = this.getEffectivePrice(pricing);

        return regularPrice > 0 && effectivePrice < regularPrice;
    }

    /**
     * Format pricing object with standardized structure
     */
    static formatPricingObject(pricing: any): any {
        const regularPrice = parseFloat(pricing.regularPrice || pricing.regular_price) || 0;
        const listPrice = parseFloat(pricing.listPrice || pricing.list_price) || 0;
        const salePrice = parseFloat(pricing.salePrice || pricing.sale_price) || 0;
        const specialPrice = parseFloat(pricing.specialPrice || pricing.special_price) || 0;

        const effectivePrice = this.getEffectivePrice({
            regularPrice,
            salePrice,
            specialPrice,
        });

        const savings = this.calculateSavings(regularPrice, effectivePrice);

        return {
            regularPrice: this.formatCurrency(regularPrice),
            listPrice: this.formatCurrency(listPrice),
            salePrice: this.formatCurrency(salePrice),
            specialPrice: this.formatCurrency(specialPrice),
            effectivePrice: this.formatCurrency(effectivePrice),
            saveAmount: this.formatCurrency(savings.saveAmount),
            savePercent: this.formatCurrency(savings.savePercent),
            shipping: this.formatCurrency(pricing.shipping || 0),
            handling: this.formatCurrency(pricing.handling || 0),
            corePrice: this.formatCurrency(pricing.corePrice || pricing.core_price || 0),
            isOnSale: this.isOnSale({ regularPrice, salePrice, specialPrice }),
        };
    }

    /**
     * Compare prices for sorting
     */
    static comparePrices(pricingA: any, pricingB: any, direction: 'asc' | 'desc' = 'asc'): number {
        const priceA = this.getEffectivePrice(pricingA);
        const priceB = this.getEffectivePrice(pricingB);

        if (direction === 'desc') {
            return priceB - priceA;
        }

        return priceA - priceB;
    }

    /**
     * Filter products by price range
     */
    static isInPriceRange(pricing: any, minPrice?: number, maxPrice?: number): boolean {
        const effectivePrice = this.getEffectivePrice(pricing);

        if (minPrice !== undefined && effectivePrice < minPrice) {
            return false;
        }

        if (maxPrice !== undefined && effectivePrice > maxPrice) {
            return false;
        }

        return true;
    }

    /**
     * Get price tier based on price ranges
     */
    static getPriceTier(pricing: any): 'budget' | 'mid' | 'premium' | 'luxury' {
        const effectivePrice = this.getEffectivePrice(pricing);

        if (effectivePrice < 50) {
            return 'budget';
        } else if (effectivePrice < 200) {
            return 'mid';
        } else if (effectivePrice < 500) {
            return 'premium';
        } else {
            return 'luxury';
        }
    }

    /**
     * Calculate bulk pricing discounts
     */
    static calculateBulkDiscount(quantity: number, unitPrice: number, discountTiers: any[]): {
        discountPercent: number;
        discountAmount: number;
        finalPrice: number;
    } {
        let discountPercent = 0;

        // Find applicable discount tier
        for (const tier of discountTiers) {
            if (quantity >= tier.minQuantity) {
                discountPercent = Math.max(discountPercent, tier.discountPercent);
            }
        }

        const discountAmount = (unitPrice * quantity * discountPercent) / 100;
        const finalPrice = (unitPrice * quantity) - discountAmount;

        return {
            discountPercent,
            discountAmount: Math.round(discountAmount * 100) / 100,
            finalPrice: Math.round(finalPrice * 100) / 100,
        };
    }

    /**
     * Format price for display with currency symbol
     */
    static formatDisplayPrice(price: any, currency: string = '$'): string {
        const formattedPrice = this.formatCurrency(price);

        if (parseFloat(formattedPrice) === 0) {
            return 'Call for Price';
        }

        return `${currency}${formattedPrice}`;
    }

    /**
     * Get shipping cost based on price and weight
     */
    static calculateShipping(price: number, weight: number, shippingRules: any): number {
        // Free shipping threshold
        if (price >= (shippingRules.freeShippingThreshold || 99)) {
            return 0;
        }

        // Weight-based shipping
        if (weight && shippingRules.weightBased) {
            return weight * (shippingRules.pricePerPound || 2.50);
        }

        // Flat rate shipping
        return shippingRules.flatRate || 9.99;
    }

    /**
     * Check if core charge applies
     */
    static hasCoreCharge(product: any): boolean {
        return !!(product.corePrice && parseFloat(product.corePrice) > 0);
    }

    /**
     * Validate pricing data
     */
    static validatePricing(pricing: any): {
        isValid: boolean;
        errors: string[];
    } {
        const errors = [];

        if (!pricing.regularPrice || parseFloat(pricing.regularPrice) <= 0) {
            errors.push('Regular price must be greater than 0');
        }

        if (pricing.salePrice && parseFloat(pricing.salePrice) >= parseFloat(pricing.regularPrice)) {
            errors.push('Sale price must be less than regular price');
        }

        if (pricing.shipping && parseFloat(pricing.shipping) < 0) {
            errors.push('Shipping cost cannot be negative');
        }

        return {
            isValid: errors.length === 0,
            errors,
        };
    }
}