import ApiService from './ApiService';
import { plural } from 'pluralize';
import TIMEOUTS from './timeouts';
import urls  from './urls';
import MetaTransformer, { MetaItem, MetaTransformerInterface } from './MetaTransformer';

export interface MetaInterface extends ApiService {
    getByPage(page: string, params: object, content?: {title: string}): Promise<object>
}
export default class Meta extends ApiService implements MetaInterface {
    transformer: MetaTransformerInterface;
    transformers: MetaTransformer;
    constructor() {
        super();

        this.transformers = new MetaTransformer();
    }

    getByPage(page: string, params?: object, content?: {title: string}): Promise<object> {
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
                    resolve(this.transformers.collection(newMeta));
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

    concatHome(collection:[]= []) {
        const home = [
            {
                properties: [
                    {
                        key: 'property',
                        value: 'og:url',
                    },
                    {
                        key: 'content',
                        value: 'https://www.carparts.com/',
                    },
                ],
            },
            {
                properties: [
                    {
                        key: 'property',
                        value: 'og:type',
                    },
                    {
                        key: 'content',
                        value: 'website',
                    },
                ],
            },
            {
                properties: [
                    {
                        key: 'property',
                        value: 'og:title',
                    },
                    {
                        key: 'content',
                        value: 'CarParts.com - Right Parts. Right Now.',
                    },
                ],
            },
            {
                properties: [
                    {
                        key: 'property',
                        value: 'og:description',
                    },
                    {
                        key: 'content',
                        value: 'Get the right auto parts, right now at CarParts.com.',
                    },
                ],
            },
            {
                properties: [
                    {
                        key: 'property',
                        value: 'og:image',
                    },
                    {
                        key: 'content',
                        value: 'https://cld.partsimg.com/image/upload/v1605665602/carparts/misc/share/og-image.png',
                    },
                ],
            },
        ];

        if (!collection['tags']) {
            collection['tags'] = [];
        }
        collection['tags'] = [...collection['tags'], ...home];

        return collection;
    }

    noIndexNoFollow() {
        return {
            properties: [
                {
                    key: 'name',
                    value: 'robots',
                },
                {
                    key: 'content',
                    value: 'noindex, nofollow, nosnippet, noarchive',
                },
            ],
        };
    }

    transformTitle(metaTitle = '', page: {attributes?} = {}, lowestPrice: number = 0, currency = '$') {
        const partName = page.attributes?.part?.part_name ?? '';
        let formattedTitle = metaTitle;

        if (lowestPrice !== 0) {
            formattedTitle = formattedTitle.replace('{price}', Math.round(lowestPrice).toString());
        } else {
            formattedTitle = formattedTitle.replace(`from ${currency}{price} `, '');
        }

        formattedTitle = formattedTitle.replace(partName, plural(partName));
        formattedTitle = formattedTitle.replace('Car Car', 'Car');

        return formattedTitle;
    }
}


