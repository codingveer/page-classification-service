import { _, merge, get } from 'lodash';
import { BaseTransformer } from '../base/BaseTransformer';
import { IYearTransformer } from '../interfaces/ITransformer';
import Formatter from '../../core/library/seo/url/formatter';

/**
 * Specialized transformer for year and date-related SEO transformations
 */
export class SeoYearTransformer extends BaseTransformer implements IYearTransformer {
    private formatter: Formatter;

    constructor() {
        super();
        this.formatter = new Formatter();
    }

    /**
     * Transform year data
     */
    transform(input: any): any {
        return this.getAllSeoYears(input.collection || [], input.products || [], input.uri || '');
    }

    /**
     * Retrieve the SEO Year
     */
    getSeoYear(results: any, queryAttr: any, vehicleParams: any): any[] {
        const vehicleAttribute = merge({}, vehicleParams);

        if (_.isEmpty(vehicleAttribute)) {
            vehicleAttribute.make = _.get(queryAttr, 'make', '');
            vehicleAttribute.model = _.get(queryAttr, 'model', '');
        }

        const years = this.formatter.mapYearsToPartMakeModel(
            results,
            _.get(queryAttr, 'part', ''),
            _.get(queryAttr, 'make', ''),
            _.get(queryAttr, 'model', ''),
            _.get(queryAttr, 'site', ''),
        );

        return years;
    }

    /**
     * Aggregate All years from any collection
     */
    getAllSeoYears(collection: any[] = [], products: any[] = [], uri: string = ''): any[] {
        let formatted = [];
        const cleanYears = [];

        // Extract years from products fitNotes
        _.each(products, (product) => {
            const fitNotes = _.get(product, 'fitNotes', []);
            _.each(fitNotes, (fitnote) => {
                const yearString = _.get(fitnote, 'year', false);
                const yearList = _.split(yearString, '-');
                const from = _.trim(_.get(yearList, [0], false));
                const to = _.trim(_.get(yearList, [1], false));
                let years = [];

                // Get range years
                if (to > from && (from !== false && to !== false)) {
                    years = this._getBetween(from, to);
                    formatted = _.concat(formatted, years);
                }
            });
        });

        // Extract years from collection
        _.each(collection, (shopByYear) => {
            cleanYears.push(shopByYear.text);
        });

        // Unique collection then sort in descending order
        formatted = _.uniq(_.concat(formatted, cleanYears)).sort((a, b) => b - a);

        return this.formatSeoYears(formatted, uri);
    }

    /**
     * Transform shop by years with make and model information
     */
    transformShopByYears(years: any[] = [], make: string = '', model: string = ''): any[] {
        const shopByYears = [];

        _.each(years, (year) => {
            shopByYears.push({
                link: year.link,
                text: `${year.text} ${make} ${model}`,
                year: parseInt(year.text, 10),
            });
        });

        return shopByYears;
    }

    /**
     * Format all seo years with fitment to shopByYears format
     */
    formatSeoYears(years: any[] = [], uri: string = ''): any[] {
        const shopByYears = [];
        let cleanUri = uri;

        if (uri.endsWith('/')) {
            cleanUri = uri.slice(0, -1);
        }

        _.each(years, (year) => {
            if (year >= 1985) {
                shopByYears.push({
                    link: `${cleanUri}/${year}`,
                    text: year,
                });
            }
        });

        return shopByYears;
    }

    /**
     * Generate All Years in between
     */
    private _getBetween(from: string | number = 0, to: string | number = 0): string[] {
        const between = [];
        const fromYear = Number(from);
        const toYear = Number(to);

        const diff = toYear - fromYear;
        let tempYear = fromYear;

        for (let counter = 0; counter <= diff; counter++) {
            between.push(_.toString(tempYear));
            tempYear++;
        }

        return between;
    }
}