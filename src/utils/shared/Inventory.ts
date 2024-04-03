import { InventoryBody, InventoryDetails, InventoryRes, InventoryResponse } from '../../modules/recommendation/recommendation.type';
import ApiService from './ApiService';
import TIMEOUTS from './timeouts';

export default class Inventory extends ApiService {
    constructor() {
        super();
    }

    getInventoryPromiseByIdBatch(items: string[]): Promise<InventoryResponse> {
        const result = this.getInventoryPromiseById(items);
        return result;
    }

    getInventoryPromiseById(items: string[]): Promise<InventoryResponse> {
        const clientId = process.env.INVENTORY_SERVICE_CLIENT_ID ?? ''
        const maxBatchSize = process.env.INVENTORY_MAX_BATCH_SIZE ?? 15

        const body: InventoryBody = {
            data: {
                clientId,
                items: items.slice(0, +maxBatchSize),
            },
        };

        const inventoryPromise = this._sendInventoryRequest('SeCheckInventoryByProductId', body);
        return inventoryPromise;
    }

    async _sendInventoryRequest(path: string, body: InventoryBody): Promise<InventoryResponse> {
        return new Promise((resolve, reject) => {
            const baseUrl = process.env.INVENTORY_SERVICE_URL;
            const timeout = TIMEOUTS.INVENTORY
            const url = `${baseUrl}/${path}`;
            const options = {
                timeout,
            };

            this.http.post(url, body, options)
                .then((response: Partial<InventoryRes>) => {
                    const data = response?.data?.data ??  null
                    if (!data) {
                        return reject(
                            {
                                code: 400,
                                message: 'Inventory data not available.'
                            }
                        );
                    }


                    const value = this._groupBy(data, "product_id")
                    return resolve(value);
                })
                .catch((error: {code: number, message: string}) => reject(
                    {
                        code:error.code || 405,
                        message: error.message || 'Inventory data not available.',
                    }
                ));
        });
    }

    _groupBy(array: InventoryDetails[], key: keyof InventoryDetails): InventoryResponse {
        return array.reduce((result, currentValue) => {
            const currentKey = String(currentValue[key]);
            if (!result[currentKey]) {
                result[currentKey] = [];
            }
            result[currentKey].push(currentValue);
            return result;
        }, {} as InventoryResponse);
    }
}
