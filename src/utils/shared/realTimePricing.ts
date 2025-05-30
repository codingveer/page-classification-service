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
        console.error('Error fetching real-time pricing:', error);
        throw new Error('Failed to fetch real-time pricing');
    }
}

export const prepareIds = (id) => {
    let ids = id;

    if (isArray(ids)) {
        ids = ids.join('|');
    }

    return ids;
}