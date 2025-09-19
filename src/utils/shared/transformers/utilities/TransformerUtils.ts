import { _ } from 'lodash';

/**
 * Common utilities for transformers
 */
export class TransformerUtils {

    /**
     * Safe property getter with default value
     */
    static safeGet<T>(obj: any, path: string, defaultValue: T): T {
        return _.get(obj, path, defaultValue);
    }

    /**
     * Check if object is valid for transformation
     */
    static isValidObject(obj: any): boolean {
        return _.isObject(obj) && !_.isEmpty(obj);
    }

    /**
     * Check if array is valid for transformation
     */
    static isValidArray(arr: any): boolean {
        return _.isArray(arr) && arr.length > 0;
    }

    /**
     * Transform array with error handling
     */
    static safeTransformArray<T, R>(
        array: T[],
        transformer: (item: T) => R,
        defaultValue: R[] = []
    ): R[] {
        if (!this.isValidArray(array)) {
            return defaultValue;
        }

        try {
            return array.map(transformer);
        } catch (error) {
            console.error('Array transformation failed:', error);
            return defaultValue;
        }
    }

    /**
     * Clean and sanitize URI
     */
    static cleanUri(uri: string): string {
        if (!uri || typeof uri !== 'string') {
            return '';
        }
        return uri.endsWith('/') ? uri.slice(0, -1) : uri;
    }

    /**
     * Format currency values
     */
    static formatCurrency(value: any): string {
        const numValue = Number(value);
        return isNaN(numValue) ? '0.00' : numValue.toFixed(2);
    }

    /**
     * Extract year from string
     */
    static extractYear(yearString: string): number | null {
        if (!yearString || typeof yearString !== 'string') {
            return null;
        }

        const year = parseInt(yearString.trim(), 10);
        return isNaN(year) ? null : year;
    }

    /**
     * Generate years between two dates
     */
    static generateYearRange(from: string | number, to: string | number): string[] {
        const fromYear = Number(from);
        const toYear = Number(to);

        if (isNaN(fromYear) || isNaN(toYear) || fromYear > toYear) {
            return [];
        }

        const years = [];
        for (let year = fromYear; year <= toYear; year++) {
            years.push(year.toString());
        }

        return years;
    }

    /**
     * Validate year is within acceptable range
     */
    static isValidYear(year: any): boolean {
        const yearNum = Number(year);
        return !isNaN(yearNum) && yearNum >= 1985 && yearNum <= new Date().getFullYear() + 2;
    }

    /**
     * Transform pricing object with proper formatting
     */
    static transformPricing(pricing: any): any {
        if (!this.isValidObject(pricing)) {
            return {
                shipping: '0.00',
                handling: '0.00',
                specialPrice: '0.00',
                saveAmount: '0.00',
                savePercent: '0.00',
                regularPrice: '0.00',
                listPrice: '0.00',
                corePrice: '0.00',
                shippingFactor: '',
            };
        }

        return {
            shipping: this.formatCurrency(_.get(pricing, 'shipping', 0)),
            handling: this.formatCurrency(_.get(pricing, 'handling', 0)),
            specialPrice: this.formatCurrency(_.get(pricing, 'special_price', 0)),
            saveAmount: this.formatCurrency(_.get(pricing, 'save_amount', 0)),
            savePercent: this.formatCurrency(_.get(pricing, 'save_percent', 0)),
            regularPrice: this.formatCurrency(_.get(pricing, 'regular_price', 0)),
            listPrice: this.formatCurrency(_.get(pricing, 'list_price', 0)),
            corePrice: this.formatCurrency(_.get(pricing, 'core', 0)),
            shippingFactor: _.get(pricing, 'shipping_factor', ''),
        };
    }

    /**
     * Convert boolean flags from various formats
     */
    static parseBoolean(value: any): boolean {
        if (typeof value === 'boolean') {
            return value;
        }
        if (typeof value === 'string') {
            return value.toLowerCase() === 'true' || value === '1';
        }
        if (typeof value === 'number') {
            return value !== 0;
        }
        return false;
    }

    /**
     * Format date for display
     */
    static formatDate(dateString: string): string {
        if (!dateString) {
            return '';
        }

        try {
            const date = new Date(dateString.split(' ')[0]);
            const dateArr = date.toString().split(' ');
            return `${dateArr[1]} ${dateArr[2]}, ${dateArr[3]}`;
        } catch (error) {
            console.error('Date formatting failed:', error);
            return dateString;
        }
    }

    /**
     * Build link from components
     */
    static buildLink(components: (string | null)[]): string {
        return '/' + components
            .filter(component => component !== null && component !== undefined)
            .join('/')
            .toLowerCase();
    }

    /**
     * Extract meta information safely
     */
    static extractMetaInfo(metaInfo: any): any {
        if (!this.isValidObject(metaInfo)) {
            return {
                numberOfPages: 1,
                currentPage: 1,
                productsPerPage: 0,
                totalRecords: 0,
            };
        }

        return {
            numberOfPages: this.safeGet(metaInfo, 'Number of Pages', 1),
            currentPage: this.safeGet(metaInfo, 'Page Number', 1),
            productsPerPage: this.safeGet(metaInfo, 'Number of Records per Page', 0),
            totalRecords: this.safeGet(metaInfo, 'Total Number of Matching Records', 0),
        };
    }

    /**
     * Merge transformer results safely
     */
    static mergeResults<T>(...results: T[]): T {
        return _.merge({}, ...results.filter(result => this.isValidObject(result)));
    }
}