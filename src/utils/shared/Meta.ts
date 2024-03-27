import ApiService from './ApiService';
import TIMEOUTS from './timeouts';
import urls  from './urls';
import MetaTransformer, { MetaItem, MetaTransformerInterface } from './MetaTransformer';

export interface MetaInterface extends ApiService {
    getByPage(page: string, params: object, content?: {title: string}): Promise<object>
}
export default class Meta extends ApiService implements MetaInterface {
    transformer: MetaTransformerInterface;
    constructor() {
        super();

        this.transformer = new MetaTransformer();
    }

    getByPage(page: string, params: object, content: {title: string}): Promise<object> {
        const fn = (): Promise<object> => new Promise((resolve, reject) => {
            const url = `${this.baseUrl}${urls.METAS}${page}`;
            const body = { site: this.getDomain(), data: params };
            const options = {
                headers: this.headers,
                timeout: TIMEOUTS.SEO_NEXUS,
            };
            let newMeta: MetaItem = {} as MetaItem;
            this.http.post(url, body, options)
                .then((response) => {
                    const { data } = response.data;
                    newMeta = data;
                    if (content && content.title) {
                        newMeta.tags.title = content.title;
                    }
                    resolve(this.transformer.collection(newMeta));
                })
                .catch(error => reject({
                    code: error.code || 400,
                    message: error.message || 'Unable to process the request.',
                }
                )
                );
        });

        return fn()
    }
}
