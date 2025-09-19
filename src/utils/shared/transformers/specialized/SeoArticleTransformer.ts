import { _ } from 'lodash';
import { BaseTransformer } from '../base/BaseTransformer';
import { IArticleTransformer } from '../interfaces/ITransformer';
import PageTransformer from '../PageTransformer';

/**
 * Specialized transformer for article and document-related SEO transformations
 */
export class SeoArticleTransformer extends BaseTransformer implements IArticleTransformer {
    private pageTransformer: PageTransformer;

    constructor() {
        super();
        this.pageTransformer = new PageTransformer();
    }

    /**
     * Transform makes data for articles
     */
    transform(input: any): any {
        return this.article(input);
    }

    /**
     * Retrieve article data and transform it
     */
    article(makes: any): any[] {
        return this._transform(makes, 'article');
    }

    /**
     * Transform document page with articles and summaries
     */
    transformDocumentPage(results: any): any {
        if (!_.isObject(results)) {
            return {};
        }

        let articleHeading = '';

        // Build article heading from attributes
        _(results.attributes).keys().each((key) => {
            const nodeName = `${key}_name`;
            const attrValue = _.get(results.attributes[key], nodeName, '');
            articleHeading += `${attrValue} `;
        });

        // Transform articles data
        _.set(results, 'articles.data', this.pageTransformer.transformArticles(results));
        _.set(results, 'articles.header', `${articleHeading.trim()} Guides`);
        _.set(results, 'summary.data', this.pageTransformer.transformElement(results, 'summary'));

        return results;
    }

    /**
     * Retrieve the Article Data (passthrough)
     */
    getArticleData(results: any): any {
        return results;
    }

    /**
     * Retrieve the Contents (passthrough)
     */
    getContents(results: any): any {
        return results;
    }

    /**
     * Returns the related category result for brand parts
     */
    getBrandPart(results: any[]): any[] {
        const res = [];

        _.each(results, (item) => {
            res.push({
                text: item.part_name,
                image: '',
                link: '',
            });
        });

        return res;
    }

    /**
     * Transform collection base from the key
     */
    private _transform(collection: any, key: string): any[] {
        if (!_.isObject(collection)) {
            return [];
        }

        const result = [];

        if (key in collection) {
            result.push(collection[key]);
        }

        return result;
    }
}