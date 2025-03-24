import { Section, SectionItem } from "@constructor-io/constructorio-node/src/types";
import { Suggestion } from "./autoSuggest.type";
import { DataFacet, Vehicle } from "../search/search.type";
import { formatProductUri, formatSkuTitle } from "../search/search.helpers";

const autoSuggestDataMapper = (data: Section) => {
    const suggestion: Suggestion[] = [];
    data.forEach(info => {
        const formattedValue = capitalizeSentence(info.value)
        suggestion.push({
            url: formattedValue || ''
        })
    });

    return { suggestion };
}


const getProductResponse = (products?: Partial<SectionItem>, vehicle?: Vehicle) => {
    if (!products) {
        return []
    }

    const formattedProducts = products.map(product => {
        const details = product.data
        const groupIds = details.group_ids[0].split('>');
        const partNameFacet = details.facets ? details.facets.find(facet => facet.name === 'part') : '';
        const subCategory = groupIds[2].split('-').join(" ") ?? ''
        const part = (partNameFacet as DataFacet)?.values && (partNameFacet as DataFacet)?.values?.length ? (partNameFacet as DataFacet).values[0] as string : subCategory;
        const isUniversal = !!details.isUniversal;
        const brand = details.brand;
        const sku = details.sku
        const productUri = formatProductUri(vehicle, brand, part, sku)
        const isPrivateLabel = product?.data?.facets.find(facet => facet.name === 'privatelabel')?.values[0] === 'True'
        const mfrNumber = product?.data?.mfrNumber?.toString() ?? ''
        const skuTitle = formatSkuTitle(product?.value, vehicle, isPrivateLabel, mfrNumber)
        return {
            id: details.id,
            sku,
            url: details.url,
            brand,
            price: details.price,
            part,
            isUniversal,
            topLevelCategory: groupIds[0].split('-').join(" "),
            category: groupIds[1].split('-').join(" "),
            subCategory,
            productUri,
            skuTitle,
            mfrNumber,
            productImageUrl: details?.image_url,
        }
    })

    return formattedProducts
}

const capitalizeSentence = (sentence: string) => {
    return sentence.replace(/\b\w/g, function (match) {
        return match.toUpperCase();
    });
}

export {
    autoSuggestDataMapper,
    capitalizeSentence,
    getProductResponse
}