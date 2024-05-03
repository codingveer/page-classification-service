import ApiService from './ApiService';
import TIMEOUTS from './timeouts';
import urls from './urls';
import BreadcrumbTransformer, { BreadcrumbTransformerInterface } from './BreadcrumbTransformer';
import { Result } from '../../modules/search/search.type';
import { BreadcrumbParams } from '../../modules/compositeSearch/compositeSearch.type';

export interface BreadcrumbInterface extends ApiService {
    getByPage(page: string, params: object): Promise<object>;
}
export default class Breadcrumb extends ApiService {
    transformer: BreadcrumbTransformerInterface;
    /** @inheritdoc */
    constructor() {
        super();

        this.transformer = new BreadcrumbTransformer();
    }

    /**
   * Get breadcrumbs of a page type based on the parameters.
   *
   * @param {String} page
   * @param {Object} params
   *
   * @returns {Object<Promise>}
   */
    getByPage(page: string, params: BreadcrumbParams) {
        const fn = (): Promise<Result[] | undefined[]> | Promise<object> => new Promise((resolve, reject) => {
            const url = `${this.baseUrl}${urls.BREAD_CRUMBS}${page}`;
            const body = { site: this.getDomain(), data: params };
            const options = {
                headers: this.headers,
                timeout: TIMEOUTS.SEO_NEXUS,
            };

            this.http.post(url, body, options)
                .then((response) => {
                    const { data } = response.data;
                    
                    if(!params?.part) {
                        return resolve(null)
                    }

                    if (page === 'year_make_model' || page === 'year_make_model_part') {
                        return resolve(this.transformer.collectionYmm(data.breadcrumbs));
                    }

                    return resolve(this.transformer.collection(data.breadcrumbs));
                })
                .catch(error => reject(
                    {
                        code: error.code || 404,
                        message: error.message || 'Unable to process the request.',
                    },

                ));
        });

        return fn()

    }
}
