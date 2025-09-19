import { _ } from 'lodash';
import { BaseTransformer } from '../base/BaseTransformer';
import { ISearchTransformer } from '../interfaces/ITransformer';

/**
 * Specialized transformer for search and refinement-related SEO transformations
 */
export class SeoSearchTransformer extends BaseTransformer implements ISearchTransformer {

    /**
     * Transform search results
     */
    transform(input: any): any {
        return this.search(input);
    }

    /**
     * Search for the product/listing/hose and everything thanks to refinements
     */
    search(results: any): any {
        if (!results?.value?.getRefinements?.value) {
            return {};
        }
        return this.transformRefinements(results.value.getRefinements.value);
    }

    /**
     * Retrieve Refinements data and Transform its data into a new output format
     */
    transformRefinements(refinements: any): any {
        const resultRefinements = {
            selected: [],
            available: [],
        };

        // Handle selected refinements
        if (refinements.selectedRefinements !== null) {
            resultRefinements.selected.push({
                name: refinements.selectedRefinements[0].name,
                value: refinements.selectedRefinements[0].value,
                link: refinements.selectedRefinements[0]['Removal Link'],
            });
        }

        // Handle available refinements
        _.each(refinements, (refinementType, key) => {
            if (refinementType === null || !('link' in refinementType)) {
                return;
            }

            const value = [];

            _.each(refinementType.link, (refineObj, refinekey) => {
                value.push({
                    text: refinekey,
                    link: refineObj.Link,
                    numRec: refineObj.NumRecs,
                });
            });

            resultRefinements.available.push({
                name: key,
                values: value,
            });
        });

        return resultRefinements;
    }

    /**
     * Transform seorefinements api response of elastic server
     */
    getRefinedData(data: any): any[] {
        return _.get(data, 'data.data', []);
    }
}