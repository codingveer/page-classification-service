import { get } from 'lodash';
import { NOT_FOUND, EXPECTATION_FAILED } from 'http-status-codes';
import ApiService from './ApiService';
import urls from './configs/services/urls';
import TIMEOUTS from './configs/timeouts';
import { RepairToolsError } from './errors/classes/api';

export default class ProductTools extends ApiService {

    /** @inheritdoc */
    constructor() {
        super();
    }

    /**
   *
   * @param {Number} productId
   *
   * @returns {Array<Promise>}
   */
    getRepairToolsDetails(productId) {
  
        return () => new Promise((resolve, reject) => {
            const url = `${this.baseUrl}${urls.REPAIR_TOOLS}/${productId}/tools`;

            this.http.get(url, {
                timeout: TIMEOUTS.PRODUCT_TOOLS,
            })
                .then((response) => {
                    const data = get(response, 'data.data.tools', null);

                    if (!data) {
                        return reject(
                            new RepairToolsError(
                                NOT_FOUND,
                                'Repair Tools data is not available.',
                                {},
                                { data },
                            ),
                        );
                    }

                    return resolve(data);
                })
                .catch(error => reject(
                    new RepairToolsError(
                        error.code || EXPECTATION_FAILED,
                        error.message || 'Repair Tools data is not available.',
                        {},
                        { url },
                    ),
                ));
        })
    }
}
