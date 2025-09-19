/**
 * Domain Helper Functions Index
 *
 * Centralized access to all domain-specific helper functions
 * organized by business domain for better maintainability
 */

import { ProductHelpers } from './ProductHelpers';
import { VehicleHelpers } from './VehicleHelpers';
import { PricingHelpers } from './PricingHelpers';

export { ProductHelpers } from './ProductHelpers';
export { VehicleHelpers } from './VehicleHelpers';
export { PricingHelpers } from './PricingHelpers';

// Re-export common types for convenience
export type { Vehicle } from '../../../../modules/products/products.type';

/**
 * Combined helpers class for backward compatibility
 */
export class DomainHelpers {
    static Product = ProductHelpers;
    static Vehicle = VehicleHelpers;
    static Pricing = PricingHelpers;
}

/**
 * Legacy compatibility exports
 * These maintain existing function names for backward compatibility
 */
export const formatProductUri = ProductHelpers.formatProductUri;
export const getImageUrl = ProductHelpers.getImageUrl;
export const getVehicleDetails = VehicleHelpers.getVehicleDetails;
export const getSelectedVehicle = VehicleHelpers.getSelectedVehicle;
export const formatCurrency = PricingHelpers.formatCurrency;
export const calculateSavings = PricingHelpers.calculateSavings;