import axios from "axios";
import { isArray } from 'lodash';

export const getRealTimePricing = async (productId: string): Promise<any> => {
    const startTime = performance.now();
    try {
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

        const response = await axios.post(url, body, { headers });
        // const responseTime = performance.now() - startTime;
        // console.log(`[${new Date().toISOString()}] Success: Real-time pricing | ProductID: ${productId} | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 200`);
        return response.data.data;
    } catch (error) {
        const responseTime = performance.now() - startTime;

        // Handle specific error types gracefully
        if (error.response?.status === 404) {
            console.warn(`[${new Date().toISOString()}] Pricing not found | ProductID: ${productId} | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 404`);
            return null; // Return null for 404s instead of throwing
        }

        if (error.response?.status === 429) {
            console.warn(`[${new Date().toISOString()}] Pricing rate limited | ProductID: ${productId} | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 429`);
            return null; // Return null for rate limiting instead of throwing
        }
        console.error(`[${new Date().toISOString()}] Error: Real-time pricing | ProductID: ${productId} | ResponseTime: ${responseTime.toFixed(2)}ms | Status: ${error.response?.status || 'NETWORK_ERROR'}`);
        const logData = {
            message: error.message,
            status: error.response?.status,
            code: error.code,
        };
        console.error('Real-time pricing error details:', JSON.stringify(logData));

        return null;
    }
}

export const prepareIds = (id) => {
    let ids = id;

    if (isArray(ids)) {
        ids = ids.join('|');
    }

    return ids;
}