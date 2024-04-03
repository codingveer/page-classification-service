import { InventoryBody, InventoryDetails, InventoryRes, InventoryResponse } from '../../modules/inventory/inventory.type';
import ApiService from './ApiService';
import TIMEOUTS from './timeouts';
import config from './configs/services/inventory';
import InventoryTransformer from './transformers/InventoryTransformer';

export default class Inventory extends ApiService {
    transformer: InventoryTransformer;
    config: { baseUrl: string; clientId: string; maxBatchSize: string; timeout: number; };
    constructor() {
        super();
        this.transformer = new InventoryTransformer();
        this.config = this._getConfig();
    }

    getInventoryByIdBatch(items: number[]): Promise<InventoryResponse> {
        const result = this.getInventoryById(items);
        return result;
    }

    getInventoryById(items: number[]): Promise<InventoryResponse> {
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

    async getInventoryBySkuBrand(items) {
        const { maxBatchSize, clientId: client_id } = this.config;
    
        const body:any = {
          client_id,
          data: {
            items: items.slice(0, maxBatchSize).map(({ sku, brand: brand_text }) => ({
              sku,
              brand_text,
            })),
          },
        };
    
        const result:any = await this._sendInventoryRequest('SeCheckInventoryBySkuBrand', body);
    
        return this.transformer.transformWithSkuBrand(result);
      }



    async _sendRequest(path: string, body: InventoryBody): Promise<InventoryResponse> {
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
                    const data:any = response?.data?.data ??  null
                    if (!data) {
                        return reject(
                            {
                                code: 400,
                                message: 'Inventory data not available.'
                            }
                        );
                    }

                    const pickedData = data.map(({ product_id, stock,status,shipping_type }) => ({ productId:product_id, stock,status,shippingType:shipping_type }));
                    return resolve(pickedData);
                })
                .catch((error: {code: number, message: string}) => reject(
                    {
                        code:error.code || 405,
                        message: error.message || 'Inventory data not available.',
                    }
                ));

        })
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

    _getConfig() {
        return config;
      }
}
