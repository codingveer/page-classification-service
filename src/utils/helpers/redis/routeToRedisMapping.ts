export const routeToRedisFlagMapping = {
    '/v2/search': 'REDIS_SEARCH_CACHE_FLAG',
    '/v2/autosuggest': 'REDIS_AUTOSUGGEST_CACHE_FLAG',
    '/v2/recommendations/:podName': 'REDIS_RECOMMENDATIONS_CACHE_FLAG',
    '/v2/partcategories': 'REDIS_ITEMS_GROUP_CACHE_FLAG',
    '/item/:id': 'REDIS_ITEMS_CACHE_FLAG',
    '/item': 'REDIS_ITEMS_CACHE_FLAG',
    '/eseo': 'REDIS_SEO_CACHE_FLAG',
    '/shipping-options/getEstimatedDeliveryDates': 'REDIS_SHIPPING_CACHE_FLAG',
    '/vehicle': 'REDIS_VEHICLE_CACHE_FLAG',
    '/v3/nav-categories': 'REDIS_NAV_CATEGORY_CACHE_FLAG'
}