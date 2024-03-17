import decode from './decode';
import { seoEncode } from './seoEncode';

export default class BreadcrumbTransformer {
    /**
   * Transform breadcrumbs array.
   *
   * @param {Array} items
   *
   * @returns {Object}
   */
    collection(items: any): any {
        if (!items) {
            return [];
        }
        const result: any[] = [];

        items.forEach((item: any) => {
            result.push({ text: decode(decodeURIComponent(item.text)), value: item.url });
        });

        return result;
    }

    collectionYmm(items: any): any {
        if (!items) {
            return [];
        }
        const result: any[] = [];

        items.forEach((item: any, index: number) => {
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
