import decode from './decode';
import { seoEncode } from './seoEncode';

export interface BreadcrumbTransformerInterface {
    collection(items: Item[]): object;
    collectionYmm(items: Item[]): Result[] | undefined[];
} 

interface Item {
    text: string;
    url: string
}

interface Result {
    text: string;
    value: string;
}
export default class BreadcrumbTransformer {
    /**
   * Transform breadcrumbs array.
   *
   * @param {Array} items
   *
   * @returns {Object}
   */
    collection(items: Item[]): object {
        if (!items) {
            return [];
        }
        const result: Result[] = [];

        items.forEach((item: Item) => {
            result.push({ text: decode(decodeURIComponent(item.text)), value: item.url });
        });

        return result;
    }

    collectionYmm(items: Item[]): Result[] | undefined[] {
        if (!items) {
            return [];
        }
        const result: Result[] = [];

        items.forEach((item: Item, index: number) => {
            const correctCasing = item.text;
            let urls = item.url;
            // YMM Casing only
            if (index === 3) {
                urls = item.url.replace(seoEncode(item.text), seoEncode(correctCasing, true));
                urls = urls.replace(
                    seoEncode(items[index - 1].text), seoEncode(items[index - 1].text, true),
                );
                urls = urls.replace(
                    seoEncode(items[index - 2].text), seoEncode(items[index - 2].text, true),
                );
            }
            result.push({ text: decode(decodeURIComponent(item.text)), value: urls });
        });

        return result;
    }
}
