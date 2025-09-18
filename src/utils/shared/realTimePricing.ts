import axios from "axios";
import { isArray } from 'lodash';

export const getRealTimePricing = async (productId: string): Promise<any> => {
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
        return response.data.data;
    } catch (error) {
        // Handle specific error types gracefully
        if (error.response?.status === 404) {
            return null; // Return null for 404s instead of throwing
        }

        if (error.response?.status === 429) {
            return null; // Return null for rate limiting instead of throwing
        }
        console.error(`[${new Date().toISOString()}] Error: Real-time pricing | ProductID: ${productId} | Status: ${error.response?.status || 'NETWORK_ERROR'}`);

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