import { SearchResponse } from "@constructor-io/constructorio-node/src/types";
import splitWordByCapitalLetters from "../../utils/helpers/splitWordByCapitalLetters";
import { AvailableRefinement, DataFacet, FitNote, ItemResponse, Refinement, ResponseFacet, Result, SearchRequest } from "./search.type";
import { FastifyRequest } from "fastify/types/request";

const searchDataMapper = (data: Result[]) => {
    const formattedResponse: ItemResponse[] = [];
    const productIds: string[] = []
    data.forEach((item: Result) => {
        const groupIds = item.data.group_ids[0].split('>')
        const regularPrice = item?.data?.facets ? item.data.facets.filter((value) => value.name === 'price')[0]?.values[0] : 0
        const productAttributes = productAttributesMapper(item?.data?.productdetails)
        const fitNotesRawDetails = item?.data?.facets.find(facet => facet.name === 'fitment')
        const fitNotes = fitNotesRawDetails ? getFitNotes(fitNotesRawDetails) : []

        productIds.push(item?.data?.id)
        formattedResponse.push({
            id: item?.data?.id,
            productImageUrl: item?.data?.image_url,
            skuTitle: item?.data?.sku_title,
            productUri: item.data?.url,
            topLevelCategory: groupIds[0].split('-').join(" "),
            category: groupIds[1].split('-').join(" "),
            subCategory: groupIds[2].split('-').join(" "),
            part: item?.data?.part || '',
            sku: "TRWTXH0872",
            brand: item?.data?.brand || '',
            pricing: {
                regular_price: item?.data?.price || +regularPrice,
            },
            fitNotes,
            productAttributes
        })
    });

    return {formattedResponse, productIds}
}

const refinementMapping = (req: FastifyRequest<{Querystring: SearchRequest}>, facets: ResponseFacet[]) => {
    const refinement: Refinement = {
        available: [],
        selected: []
    }

    const selectedRefinementKeys = req.query.refinements ? Object.keys(req.query.refinements) : []

    const currentUrl = req.url.split('?')[1];
    facets.forEach((facet) => {
        if(facet.display_name !== '__cnstrc_age' && facet.options && facet.options.length > 0) {
            let isSelected = false;
            const facetDetails: {name: string, values: AvailableRefinement[]} = {
                name: facet.display_name,
                values: []
            }

            facet.options.forEach((option) => {
                if(option.status === 'selected') {
                    isSelected = true
                }
                facetDetails.values.push({
                    text: splitWordByCapitalLetters(option.display_name),
                    numRec: option.count,
                    value: option.value,
                    link: `?${currentUrl}&refinements[${[facet.name]}]=${option.value}`
                })
            })

            if((isSelected || facetDetails.values.length === 1) && req.query.refinements) {
                let link = currentUrl
                let treat = 'append'
                let value = facetDetails.values[0].value

                if(selectedRefinementKeys.includes(facetDetails.name)) {
                    const refinementsCopy = {...req.query.refinements}
                    delete refinementsCopy[facetDetails.name]
                    const filteredRefinements = filterMapper(refinementsCopy, 'refinements') 
                    link = `?q=${req.query.q}${filteredRefinements ? `&${filteredRefinements}` : ''}`
                    treat = 'append'
                    value = req.query.refinements[facetDetails.name]
                }
                if(facetDetails.name === 'part') {
                    link = '/'
                    treat = 'redirect'
                    if(selectedRefinementKeys.includes('brand') && req.query?.refinements?.brand) {
                        link =  `?q=${req.query.refinements.brand}`
                        treat = 'append'
                    } 
                }
                if(facetDetails.name === 'brand') {
                    link = '/';
                    treat = 'redirect'
                    if(selectedRefinementKeys.includes('part') && req.query?.refinements?.part) {
                        link = `?q=${req.query.refinements.part}`
                        treat = 'append'
                    }
                }
                if(facetDetails.name === 'price') {
                    value = getPriceMapping(value) 
                }

                refinement.selected.push({
                    link,
                    "name": splitWordByCapitalLetters(facetDetails.name) ,
                    treat,
                    value
                })
            } else {
                facetDetails.name = splitWordByCapitalLetters(facetDetails.name) 
                refinement.available.push(facetDetails);
            }
        }})

    return refinement
}

const filterMapper = (refinements: { [x: string]: string } , type: string) => {
    let updatedString = ''
    Object.entries(refinements).forEach(([key,value], index, array) => {
        updatedString += `${type}[${key}]=${value}${index === array.length - 1 ? '' : '&'}`
    })

    return updatedString
}

const productAttributesMapper = (attributes: object) => {
    const productAttributes: {label: string, value: string}[] = [];

    typeof attributes === 'object' &&  Object.entries(attributes).forEach(([label, value]: [label: string, value: string]) => {
        const modifiedLabel = splitWordByCapitalLetters(label)
        productAttributes.push({
            label: modifiedLabel,
            value 
        })
    })

    return productAttributes
}

const getSortingDetails = (sort?: string) => {
    const sortingOption = {
        sortBy: '',
        sortOrder: ''
    }

    switch (sort) {
        case 'price-high': 
            sortingOption.sortBy = 'price'
            sortingOption.sortOrder = 'descending'
            break;
        case 'price-low':
            sortingOption.sortBy = 'price'
            sortingOption.sortOrder = 'ascending'
            break;
        default:
            sortingOption.sortBy = 'relevance'
            sortingOption.sortOrder = 'descending'
    }

    return sortingOption
}


const getFinalSearchResponse = (req: FastifyRequest<{Querystring: SearchRequest}>, response: SearchResponse) => {
    const searchSuggestions = response.response.results
    const refinements = refinementMapping(req, response?.response?.facets)
    const { formattedResponse, productIds } = searchDataMapper(searchSuggestions);
    const searchTerm = response?.request?.term?.split('_').join(' ') || ''

    const finalResponse = {
        data: 
            {
                products: 
                    {
                        items: formattedResponse,
                        refinements,    
                        resultCount: response?.response?.total_num_results || 0,
                        pagination: {
                            numberOfPages: Math.ceil(+response.response.total_num_results/ (+(response?.request?.num_results_per_page || 1) )),
                            currentPage: response.request.num_results_per_page,
                            productsPerPage: response.request.num_results_per_page
                        },
                        sortBy: response.request.sort_by,
                        selectedPart: '',
                        selectedBrand: '',
                        selectedKeyword: searchTerm,
                        selectedVehicle: [],
                        vehicleKeyword: false,
                        searchKeyword: response.request.term,
                        isVehicleFit: false,
                        productIds
                    }
            }
    }

    return finalResponse;
}

const getPriceMapping = (value: string) => {
    switch(value) {
        case "\"-inf\"-\"50\"":
            return 'Less than 50$'
        case "\"50\"-\"100\"":
            return '$50 - $100'
        case "\"100\"-\"250\"":
            return '$100 - $250'
        case "\"250\"-\"500\"":
            return '$250 - $500'
        case "\"500\"-\"1000\"":
            return '$500 - $1000'
        case "\"1000\"-\"inf\"":
            return 'More Than $1000'
        default:
            return 'Less than 50$' 
    }
}

const getFitNotes = (rawFitNotes: DataFacet) => {
    const fitNotes: FitNote[] = [];

    rawFitNotes.values.forEach((value: string | number) => {
        const entries = String(value).replace(/__/g, "-").split('_');
        if(entries.length >= 5) {
            fitNotes.push({
                year: entries[0].replace(/-/g, ' '),
                make: entries[1].replace(/-/g, ' '), 
                model: entries[2].replace(/-/g, ' '),
                submodel: entries[3].replace(/-/g, ' '),
                engine: entries[4].replace(/-/g, ' '),
            })
        }
    })
    return fitNotes
}

export  {
    searchDataMapper,
    refinementMapping,
    filterMapper,
    getSortingDetails,
    getFinalSearchResponse
}