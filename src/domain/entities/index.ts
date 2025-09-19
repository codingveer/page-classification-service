export * from './ProductCatalogEntities';
// Backward compatibility - avoid re-exporting conflicts
export {
    ProductMapping as LegacyProductMapping,
    Product as LegacyProduct,
    ProductFilter as LegacyProductFilter,
    ProductSearchResult as LegacyProductSearchResult,
    ConfigurationItem as LegacyConfigurationItem
} from './Product';