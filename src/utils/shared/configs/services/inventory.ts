import TIMEOUTS from '../timeouts';

export const baseUrl = process.env.INVENTORY_SERVICE_URL;
export const maxBatchSize = process.env.INVENTORY_MAX_BATCH_SIZE;

export const clientId = process.env.INVENTORY_SERVICE_CLIENT_ID;

export default {
    baseUrl,
    clientId,
    maxBatchSize,
    timeout: TIMEOUTS.INVENTORY,
};
