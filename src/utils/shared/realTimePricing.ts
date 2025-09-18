import axios from "axios";
import { isArray } from 'lodash';
import { getCache, setCache } from '../helpers/redis/redis.service';
import { rtpiCircuitBreaker } from '../helpers/circuitBreaker';
import { performanceMonitor } from '../helpers/performanceMonitor';

// Cache for real-time pricing results (5 minutes TTL)
const RTPI_CACHE_TTL = 300; // 5 minutes in seconds

export const getRealTimePricing = async (productId: string): Promise<any> => {
    return performanceMonitor.measureOperation(`getRealTimePricing_${productId}`, 'rtpi', async () => {
        try {
            // Check cache first
            const cacheKey = `rtpi_${productId}`;
            const cachedPrice = await getCache(cacheKey);
            if (cachedPrice) {
                return cachedPrice;
            }

            // Use circuit breaker for RTPI calls
            const priceData = await rtpiCircuitBreaker.execute(
                async () => {
                    const { SECURE_URL_GATEWAY, API_GATEWAY_KEY } = process.env;
                    const url = `${SECURE_URL_GATEWAY}/PriceInventory/v1/checkInventories`;
                    const headers = {
                        apiKey: API_GATEWAY_KEY,
                    };
                    const body = {
                        site: 'carparts.com',
                        product_id: productId,
                        type: '',
                    };

                    const response = await axios.post(url, body, {
                        headers,
                        timeout: 3000 // 3 second timeout for pricing calls
                    });

                    return response.data.data;
                },
                () => {
                    // Fallback: return null if circuit is open
                    console.warn(`[${new Date().toISOString()}] RTPI circuit breaker open - returning null for ProductID: ${productId}`);
                    return null;
                }
            );

            // Cache the result for 5 minutes
            if (priceData) {
                await setCache(cacheKey, JSON.stringify(priceData), true, RTPI_CACHE_TTL);
            }

            return priceData;
        } catch (error) {
            // Handle specific error types gracefully
            if (error.response?.status === 404) {
                return null; // Return null for 404s instead of throwing
            }

            if (error.response?.status === 429) {
                return null; // Return null for rate limiting instead of throwing
            }

            if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
                console.error(`[${new Date().toISOString()}] Timeout: Real-time pricing | ProductID: ${productId} | Timeout after 3s`);
                return null;
            }

            console.error(`[${new Date().toISOString()}] Error: Real-time pricing | ProductID: ${productId} | Status: ${error.response?.status || 'NETWORK_ERROR'}`);

            return null;
        }
    });
}

export const prepareIds = (id) => {
    let ids = id;

    if (isArray(ids)) {
        ids = ids.join('|');
    }

    return ids;
}