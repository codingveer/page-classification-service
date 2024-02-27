import { SearchResponse } from "@constructor-io/constructorio-node/src/types";
import splitWordByCapitalLetters from "../../utils/helpers/splitWordByCapitalLetters";
import { AvailableRefinement, DataFacet, FacetType, ItemResponse, Refinement, ResponseFacet, Result, SearchRequest, Vehicle, VehicleFilter } from "./search.type";
import { FastifyRequest } from "fastify/types/request";

const searchDataMapper = (data: Result[]) => {
    const formattedResponse: ItemResponse[] = [];
    const productIds: string[] = []
    let allUniversal: boolean | string = true;
    data.forEach((item: Result) => {
        const groupIds = item.data.group_ids[0].split('>')
        const regularPrice = item?.data?.facets ? item.data.facets.filter((value) => value.name === 'price')[0]?.values[0] : 0
        const productAttributes = productAttributesMapper(item?.data?.productdetails)
        const fitNotesRawDetails = item?.data?.facets ? item.data.facets.find(facet => facet.name === 'fitment') : '' 
        const fitNotes = fitNotesRawDetails ? getFitNotes(fitNotesRawDetails) : []
        const isUniversal = !!item?.data?.isUniversal;
        allUniversal = isUniversal ? isUniversal : false

        productIds.push(item?.data?.id)
        formattedResponse.push({
            id: item?.data?.id,
            productImageUrl: item?.data?.image_url,
            skuTitle: item?.data?.sku_title || 'some random titl',
            productUri: item.data?.url,
            topLevelCategory: groupIds[0].split('-').join(" "),
            category: groupIds[1].split('-').join(" "),
            subCategory: groupIds[2].split('-').join(" "),
            part: item?.value || '',
            sku: item?.data?.sku || '',
            brand: item?.data?.brand || '',
            mfrNumber: item?.data?.mfrNumber || '',
            isUniversal,
            pricing: {
                regularPrice: item?.data?.price || +regularPrice,
                corePrice: 0,
                handling: 0,
                listPrice: 58.74,
                saveAmount: 19.25,
                savePercent: 33,
                shipping: 0,
                shippingFactor: 3,
                specialPrice: 0
            },
            fitNotes,
            productAttributes
        })
    });

    return {formattedResponse, productIds, allUniversal}
}

const refinementMapping = (req: FastifyRequest<{Querystring: SearchRequest}>, facets: ResponseFacet[]) => {
    const refinements: Refinement = {
        available: [],
        selected: []
    }
    const partInfo = {isPartSelected: false, partValue: ''}

    const selectedRefinementKeys = req.query.refinements ? Object.keys(req.query.refinements) : []

    const currentUrl = restructuringURL(req.url)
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
                    link: `${currentUrl}&refinements[${[facet.name]}]=${option.value}`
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
                    const vehicleDetails = req?.query?.vehicle as FacetType || {}
                    const vehicleRefinements = filterMapper(vehicleDetails, 'vehicle')
                    link = `/search?q=${req.query.q}${filteredRefinements ? `&${filteredRefinements}` : ''}${req?.query?.vehicle ? `&${vehicleRefinements}` : ''}`
                    treat = 'append'
                    value = req.query.refinements[facetDetails.name]
                }
                if(facetDetails.name === 'Part') {
                    partInfo.partValue = req.query?.refinements?.Part
                    partInfo.isPartSelected = true
                }
                if(['Price', 'price'].includes(facetDetails.name)) {
                    value = getPriceMapping(value) 
                }

                refinements.selected.push({
                    link,
                    "name": splitWordByCapitalLetters(facetDetails.name) ,
                    treat,
                    value
                })
            } else {
                facetDetails.name = splitWordByCapitalLetters(facetDetails.name) 
                refinements.available.push(facetDetails);
            }
        }})

    return {refinements, partInfo}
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

const restructuringURL = (urlString: string) => {
    let queryParams: string | string[] = urlString.split('?')[1];
    
    queryParams = queryParams.split('&').filter(param => param !== 'q=mirror');
    queryParams.unshift('q=mirror'); 
    const newUrlString = `?${queryParams.join('&')}`;

    return newUrlString
}

const getFinalSearchResponse = (req: FastifyRequest<{Querystring: SearchRequest}>, response: SearchResponse) => {
    const searchSuggestions = response.response.results
    const { refinements, partInfo} = refinementMapping(req, response?.response?.facets)
    const { formattedResponse, productIds, allUniversal } = searchDataMapper(searchSuggestions);
    const searchTerm = response?.request?.term?.split('_').join(' ') || ''
    const selectedVehicle = req?.query?.vehicle ?  getVehicle(req.query.vehicle) : {}
    const isVehicleSelected = Object.keys(selectedVehicle).length 
    const isVehicleFit = formattedResponse?.length && !allUniversal && isVehicleSelected
    const selectedPart = partInfo.isPartSelected ? partInfo.partValue : ''
    const allUniversalFlag = isVehicleSelected ? allUniversal : false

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
                        selectedPart,
                        selectedBrand: '',
                        selectedKeyword: searchTerm,
                        selectedVehicle,
                        allUniversal: allUniversalFlag || '',
                        vehicleKeyword: false,
                        searchKeyword: searchTerm,
                        isVehicleFit,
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
    const fitNotes: Vehicle[] = [];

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

const getVehicle = (vehicleDetails: VehicleFilter) => {
    const vehicle: Vehicle = {
        year: vehicleDetails.year,
        make: vehicleDetails.make,
        model: vehicleDetails.model
    }

    if(vehicleDetails.submodel) {
        vehicle.submodel = vehicleDetails.submodel 
    }
    if (vehicleDetails.cylinders && vehicleDetails.liter) {
        vehicle.engine = `${vehicleDetails.cylinders} Cyl ${vehicleDetails.liter}L`
    }

    return vehicle
}

const replaceSpaceByDoubleUnderscore = (value?: string) => {
    if(!value) {
        return ''
    }
    return value.replace(/ /g, "__")
}

const createFitmentFilter = (vehicle: VehicleFilter) => {
    const fitment = `${vehicle.year}_${replaceSpaceByDoubleUnderscore(vehicle.make)}_${replaceSpaceByDoubleUnderscore(vehicle.model)}_${replaceSpaceByDoubleUnderscore(vehicle.submodel)}_${replaceSpaceByDoubleUnderscore(vehicle.cylinders)}__Cyl__${replaceSpaceByDoubleUnderscore(vehicle.liter)}L`

    return {fitment} 
}

export  {
    searchDataMapper,
    refinementMapping,
    filterMapper,
    getSortingDetails,
    getFinalSearchResponse,
    createFitmentFilter
}