import { SearchResponse } from "@constructor-io/constructorio-node/src/types";
import { ActualPriceCasing, AvailableRefinement, DataFacet, DynamicObject, FacetType, Fitnotes, ItemResponse, Refinement, ResponseFacet, Result, SearchRequest, UserParameters, Vehicle, VehicleFilter, VehicleTitles } from "./search.type";
import { FastifyRequest } from "fastify/types/request";
import { decode } from "../../utils/shared/core/helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import Logger from "../../utils/shared/core/Logger";
import { getXCtrValues } from "../../utils/helpers";
import { EURO_BRANDS } from "./utils/constants";

const searchDataMapper = (data: Result[], vehicle?: VehicleFilter) => {
    const formattedResponse: ItemResponse[] = [];
    const productIds: string[] = []
    let allUniversal: boolean | string = data.length ? true : false;
    if (data.length) {
        data.forEach((item: Result) => {
            const groupIds = item.data.group_ids[0].split('>');
            const partNameFacet = item.data.facets ? item.data.facets.find(facet => facet.name === 'part') : '';
            const subCategory = groupIds[2].split('-').join(" ") ?? ''
            const part = (partNameFacet as DataFacet)?.values && (partNameFacet as DataFacet)?.values?.length ? (partNameFacet as DataFacet).values[0] as string : subCategory;
            const productAttributes = productAttributesMapper(item?.data?.productdetails)
            const vehiclesWithFitNote = item?.data?.af_text ? item.data.af_text[0] : {};
            const fitNotesDetails = item?.data?.fitnote ? item.data.fitnote[0] : {};
            const fitNotesRawDetails = item?.data?.facets ? item.data.facets.find(facet => facet.name === 'fitment') : {} as DataFacet
            const fitNotes = vehicle ? getFitNotes(fitNotesDetails, vehicle, vehiclesWithFitNote, fitNotesRawDetails) : [];
            const isUniversal = !!item?.data?.isUniversal;
            allUniversal = allUniversal ? isUniversal : false;
            const price = item.data?.price || 0
            const pricing = getPricingDetails(item.data?.pricing, price)
            const brand = item?.data?.brand || ''
            const sku = String(item?.data?.sku) || ''
            const productUri = formatProductUri(vehicle, brand, part, sku)
            const isPrivateLabel = item?.data?.facets.find(facet => facet.name === 'privatelabel')?.values[0] === 'True'
            const mfrNumber = item?.data?.mfrNumber ?? ''
            const skuTitle = formatSkuTitle(item?.value, vehicle, isPrivateLabel, mfrNumber, item?.data?.vehicle_titles)
            const hasFitNote = !!fitNotes?.length && !!fitNotes[0]?.fnotes
            const seRequired = vehicle && !!fitNotes?.length ? true : false

            productIds.push(item?.data?.id)
            formattedResponse.push({
                id: item?.data?.id,
                productImageUrl: item?.data?.image_url,
                skuTitle,
                productUri,
                topLevelCategory: groupIds[0].split('-').join(" "),
                category: groupIds[1].split('-').join(" "),
                subCategory,
                part,
                sku,
                brand,
                mfrNumber,
                isUniversal,
                pricing,
                fitNotes,
                productAttributes,
                isPlBrand: isPrivateLabel,
                hasFitNote,
                seRequired
            })
        });
    }

    return { formattedResponse, productIds, allUniversal }
}

const refinementMapping = (
    req: FastifyRequest<{ Querystring: SearchRequest }>,
    facets: ResponseFacet[],
    isNLPSearchCall?: boolean,
    isBrowseCall?: boolean,
    isSearchCall?: boolean
) => {
    const refinements: Refinement = {
        available: [],
        selected: []
    }
    const partInfo = { isPartSelected: false, partValue: '' }

    const selectedRefinementKeys = req.query.refinements ? Object.keys(req.query.refinements).map((key: string) => key.toLowerCase()) : []

    facets.forEach((facet) => {
        if (facet.display_name !== '__cnstrc_age' && facet.options && facet.options.length > 0) {
            let isSelected = false;
            let selectedOptionValue = ''
            const facetDetails: { name: string, facetName: string, values: AvailableRefinement[] } = {
                name: facet.display_name,
                facetName: facet.name,
                values: []
            }

            let currentUrl = ''
            facet.options.forEach((option) => {

                const updatedAvailableRefinements = addRefinementOption({refinements: req.query.refinements, facetName: facetDetails.facetName, availableRefinementValue: option.value, displayname: facet.display_name})
                const queryParamsCopy = {...req.query, refinements: updatedAvailableRefinements}
                currentUrl = generateURL(queryParamsCopy, req.routeOptions.url)

                if (option.status === 'selected') {
                    isSelected = true
                    selectedOptionValue = option.value
                }
                facetDetails.values.push({
                    facetDisplayName: facet.display_name,
                    text: option.display_name,
                    numRec: option.count,
                    value: option.value,
                    link: `${currentUrl}&isNERDisabled=true`,
                    isFilterSelected: option.status === 'selected'
                })
            })

            if (isSelected && (req.query.refinements || isBrowseCall)) {
                let link = currentUrl + '&isNERDisabled=true'
                let treat = 'append'
                let value = selectedOptionValue;

                const refinementValues = parseRefinementMultiFilterString(req.query.refinements[facetDetails.facetName])

                refinementValues.map((facetvalue: string) => {
                    if (selectedRefinementKeys.includes(facetDetails.facetName.toLowerCase())) {
                        const refinementsCopy = { ...req.query.refinements }
                        const filteredRefinements = removeSelectedRefinement({refinements:refinementsCopy, facetName: facetDetails.facetName, facetvalue})
                        const vehicleDetails = req?.query?.vehicle as FacetType || {}
                        const vehicleRefinements = filterMapper(vehicleDetails, 'vehicle')
                        link = `/search?q=${encode(req.query.q)}&isNERDisabled=true${filteredRefinements ? `&${filteredRefinements}` : ''}${req?.query?.vehicle ? `&${vehicleRefinements}` : ''}`
                        treat = 'append'
                        value = (decode(facetvalue) ?? decode(facetvalue.toLowerCase() ?? ''))
                    }
                    if (['part', 'Part'].includes(facetDetails.name)) {
                        partInfo.partValue = req.query?.refinements?.part[0]
                        partInfo.isPartSelected = true
                    }
                    if (['price', 'Price'].includes(facetDetails.name)) {
                        value = getPriceMapping(value)
                    }
    
                    refinements.selected.push({
                        link,
                        "name": facetDetails.name,
                        treat,
                        value
                    })
                })

                if(isSearchCall && (facetDetails?.name || '').toLowerCase() !== 'part') {
                    refinements.available.push(facetDetails);
                }
            }else {
                refinements.available.push(facetDetails);
            }

        }
    })

    refinements.available.forEach(refinement => {
        const selectedItems = refinement.values.filter(item => item.isFilterSelected);
        const unselectedItems = refinement.values.filter(item => !item.isFilterSelected);

        refinement.values = [...selectedItems, ...unselectedItems];
    });

    return { refinements, partInfo }
}

const addRefinementOption = ({refinements, facetName, availableRefinementValue, displayname}: {
    refinements: { [x: string]: string },
    facetName: string,
    availableRefinementValue: string,
    displayname: string
}) => {
    const updatedAvailableRefinements = {...(refinements || {})}
    if(updatedAvailableRefinements[facetName]){
        const selectedFilters = parseRefinementMultiFilterString(refinements[facetName])
        if(!selectedFilters.includes(availableRefinementValue)) updatedAvailableRefinements[facetName] += `|${encode(availableRefinementValue)}`
    }
    else updatedAvailableRefinements[facetName] = displayname === "Price" ? availableRefinementValue : encode(availableRefinementValue)

    return updatedAvailableRefinements
}

const parseRefinementMultiFilterString = (refinementStr: string): string[] => {
    if (typeof refinementStr !== 'string') return [];
    return refinementStr.split('|');
};

const removeSelectedRefinement = ({
    refinements,
    facetName,
    facetvalue,
}: {
    refinements: { [x: string]: string };
    facetName: string;
    facetvalue: string;
}) => {
    let updatedString = "";
    Object.entries(refinements).forEach(([key, value], index, array) => {

        let refinementStr = `refinements[${key}]=${encode(value)}`
        if(facetName === key){
            const refinementValuesArr = parseRefinementMultiFilterString(value);
            const refinementValue = refinementValuesArr.filter(currentValue => facetvalue !== currentValue).map(encode).join('|');
            refinementStr = refinementValue.length === 0 ? '' : `refinements[${key}]=${refinementValue}`
        }

        updatedString += `${refinementStr}${index === array.length - 1 ? "" : "&"}`;
    });

    return updatedString;
};

const filterMapper = (refinements: { [x: string]: string }, type: string) => {
    let updatedString = ''
    Object.entries(refinements).forEach(([key, value], index, array) => {
        updatedString += `${type}[${key}]=${encode(value)}${index === array.length - 1 ? '' : '&'}`
    })

    return updatedString
}

const productAttributesMapper = (attributes: object) => {
    const productAttributes: { label: string, value: string }[] = [];

    if (typeof attributes === 'object') {
        Object.entries(attributes).forEach(([label, value]: [label: string, value: string]) => {
            productAttributes.push({
                label,
                value
            })
        })
    }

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

const getFinalSearchResponse = (
    req: FastifyRequest<{ Querystring: SearchRequest }>,
    response: SearchResponse,
    searchKeyWord: string,
    isNLPSearchCall: boolean = false,
    isPostNullSearchNLPCall: boolean = false,
    userParameters: object = {},
    isBrowseCall?: boolean,
    isSearchCall?: boolean
) => {
    const redirectDetails = response?.response?.redirect
    if (redirectDetails) {
        return {
            redirect: {
                value: redirectDetails?.data?.url
            },
        }
    }

    const searchSuggestions = response.response.results
    const { term, filters } = response.request
    let fitment;
    if (filters?.fitment) {
        fitment = filters.fitment
    }
    const resultId = response.result_id
    const { refinements, partInfo } = refinementMapping(req, response?.response?.facets, isNLPSearchCall, isBrowseCall,isSearchCall)
    const { formattedResponse, productIds, allUniversal } = searchDataMapper(searchSuggestions, req.query.vehicle);
    const selectedVehicle = req?.query?.vehicle ? getVehicle(req.query.vehicle) : {}
    const isVehicleSelected = Object.keys(selectedVehicle).length
    const isVehicleFit = formattedResponse?.length && !allUniversal && !!isVehicleSelected
    const selectedPart = partInfo.isPartSelected ? partInfo.partValue : ''
    const allUniversalFlag = isVehicleSelected ? allUniversal : false
    // IF FITMENT MATCH IS FOUND AND THERE IS NO TERM, THAT PROVES THE SEARCH TERM ONLY CONTAINS YMMSE QUERY, SO IT WILL BE A VEHICLE KEYWORD
    const vehicleKeyword = fitment && fitment[0] && !term ? true : false
    const matchedTerm = getMatchedTerms(response?.response?.results?.[0]?.matched_terms)
    const searchedKeyword = decode(req.query.q)

    const finalResponse = {
        items: formattedResponse,
        refinements,
        resultCount: response?.response?.total_num_results || 0,
        pagination: {
            numberOfPages: Math.ceil(+response.response.total_num_results / (+(response?.request?.num_results_per_page || 1))),
            currentPage: response.request.page,
            productsPerPage: response.request.num_results_per_page
        },
        sortBy: response.request.sort_by,
        selectedPart,
        selectedBrand: '',
        selectedKeyword: searchedKeyword,
        selectedVehicle,
        allUniversal: allUniversalFlag || '',
        vehicleKeyword,
        searchKeyword: searchedKeyword,
        isVehicleFit,
        productIds,
        request: response.request,
        resultId,
        isNlpSearch: Boolean(isNLPSearchCall),
        retryWithNLP: isPostNullSearchNLPCall,
        matchedTerm,
        userParameters,

        /* FOR DEBUGGING, SHOULD BE REMOVED START */
        "x-ctr-value": getXCtrValues(req),
        'req.ip': req.ip
        /* FOR DEBUGGING, SHOULD BE REMOVED END */
    }

    return finalResponse;
}

const getPriceMapping = (value: string) => {
    switch (value) {
        case "\"-inf\"-\"50\"":
            return 'Less than $50'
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
            return 'Less than $50'
    }
}


const getPricingDetails = (pricingDetails: ActualPriceCasing, price: number) => {
    const regularPrice = +price || 0;
    const corePrice = pricingDetails
        && pricingDetails.core_price ? +pricingDetails.core_price : 0;
    const handling = pricingDetails
        && pricingDetails.handling ? +pricingDetails.handling : 0;
    const listPrice = pricingDetails
        && pricingDetails.list_price ? +pricingDetails.list_price : 0;
    const saveAmount = pricingDetails
        && pricingDetails.save_amount ? +pricingDetails.save_amount : 0;
    const savePercent = pricingDetails
        && pricingDetails.save_percent ? +pricingDetails.save_percent : 0;
    const shipping = pricingDetails
        && pricingDetails.shipping ? +pricingDetails.shipping : 0;
    const shippingFactor = pricingDetails
        && pricingDetails.shipping_factor ? +pricingDetails.shipping_factor : 0;
    const specialPrice = pricingDetails
        && pricingDetails.special_price ? +pricingDetails.special_price : 0;

    return {
        regularPrice,
        corePrice,
        handling,
        listPrice,
        saveAmount,
        savePercent,
        shipping,
        shippingFactor,
        specialPrice,
    };
};

const getFitNotes = (
    fitNoteDetails: DynamicObject,
    vehicle: VehicleFilter,
    fitNoteSection: DynamicObject,
    rawFitNotes: DataFacet
) => {
    const vehicleFitment = createFitmentFilter(vehicle).fitment[0];
    const vehicleFit = vehicleFitment && createFitnoteFitment(vehicleFitment);
    const fitNotes: Fitnotes[] = [];
    const vehicleWithFitNotes: Fitnotes[] = [];
    const ymmseid = new Set();

    if (Object.keys(fitNoteSection)?.length && vehicleFitment) {
        Object.keys(fitNoteSection).forEach((value) => {
            ymmseid.add(value);
            const fitNotePart = fitNoteDetails[fitNoteSection[value]];
            const vehicleSection = value.replace(/__/g, ' ').split('_');

            if (value.indexOf(vehicleFit) !== -1) {
                const fitnotes = {
                    year: vehicleSection[0],
                    make: vehicleSection[1],
                    model: vehicleSection[2],
                    ...(vehicleSection[3] === 'smd*' ? { submodel: 'All Submodels' } : { submodel: vehicleSection[3] }),
                    ...(vehicleSection[4] === 'eng*' ? { engine: 'All Engines' } : { engine: vehicleSection[4] }),
                    fnotes: fitNotePart,
                };

                vehicleWithFitNotes.push(fitnotes);
            }
        });
    }

    if (rawFitNotes?.values && rawFitNotes.values.length && vehicleFitment) {
        rawFitNotes.values.forEach((value) => {
            const entries = String(value).replace(/__/g, ' ').split('_');
            if (entries.length >= 5) {
                entries[3] = entries[3] === 'all' ? 'smd*' : entries[3]
                entries[4] = entries[4] === 'all' ? 'eng*' : entries[4]
                let vehicleId = '';
                entries.forEach((entry, index) => {
                    const sectionValue = entry.replace(/ /g, '__')
                    const lastPart = index !== entries.length - 1 ? '_' : ''
                    vehicleId += sectionValue + lastPart
                })
                if (entries[4] !== '*' && !ymmseid.has(vehicleId) && vehicleId.indexOf(vehicleFit) !== -1) {
                    fitNotes.push({
                        year: entries[0],
                        make: entries[1],
                        model: entries[2],
                        submodel: entries[3] === 'smd*' ? 'All Submodels' : entries[3],
                        engine: entries[4] === 'eng*' ? 'All Engines' : entries[4],
                        fnotes: ''
                    });
                }
            }
        });
    }

    return [...fitNotes, ...vehicleWithFitNotes];
};

const getVehicle = (vehicleDetails: VehicleFilter) => {
    const vehicle: Vehicle = {
        year: vehicleDetails.year,
        make: decode(vehicleDetails.make),
        model: decode(vehicleDetails.model)
    }

    if (vehicleDetails?.submodel) {
        vehicle.submodel = decode(vehicleDetails.submodel)
    }
    if (vehicleDetails?.cylinders && vehicleDetails?.liter) {
        vehicle.engine = decode(`${vehicleDetails.cylinders} Cyl ${vehicleDetails.liter}L`)
    }
    if (vehicleDetails?.engine) {
        vehicle.engine = decode(vehicleDetails.engine)
    }

    return vehicle
}

const replaceSpaceByDoubleUnderscore = (value?: string) => {
    if (!value) {
        return ''
    }
    return decode(value.replace(/_/g, "__").replace(/ /g, "__"), true)
}

const createFitmentFilter = (vehicle: VehicleFilter) => {
    const fitmentDetails = { fitment: [] };

    if (vehicle?.year && vehicle?.make && vehicle?.model) {
        let fitmentValue = `${vehicle.year}_${replaceSpaceByDoubleUnderscore(vehicle.make)}_${replaceSpaceByDoubleUnderscore(vehicle.model)}`;

        const subModelFitmentValue = vehicle.submodel
            ? `_${replaceSpaceByDoubleUnderscore(vehicle.submodel)}`
            : '_*';

        if (vehicle.cylinders && vehicle.liter) {
            // YMMS + all engine match case
            const allEngineFitment = fitmentValue + subModelFitmentValue + '_all';
            // YMM + all submodel and all engine case
            const ymmAllFitment = fitmentValue + "_all_all";

            fitmentDetails.fitment.push(allEngineFitment, ymmAllFitment);

            fitmentValue = fitmentValue + subModelFitmentValue +
                `_${replaceSpaceByDoubleUnderscore(vehicle.cylinders)}__Cyl__${replaceSpaceByDoubleUnderscore(vehicle.liter)}L`;
        } else if (vehicle.engine) {
            // YMMS + all engine match case
            const allEngineFitment = fitmentValue + subModelFitmentValue + '_all';
            // YMM + all submodel and all engine case
            const ymmAllFitment = fitmentValue + "_all_all";

            fitmentDetails.fitment.push(allEngineFitment, ymmAllFitment);

            fitmentValue = fitmentValue + subModelFitmentValue +
                `_${replaceSpaceByDoubleUnderscore(vehicle.engine)}`;
        } else if (vehicle.submodel) {
            // ymm + all submodel but some engine match case
            const allSubModelFitment = fitmentValue + "_all_*";
            fitmentDetails.fitment.push(allSubModelFitment);

            fitmentValue = fitmentValue + subModelFitmentValue + '_*';
        } else {
            fitmentValue = fitmentValue + '_*_*';
        }

        fitmentDetails.fitment.push(fitmentValue, 'universal');
    }

    return fitmentDetails;
};

const createNLPFitmentFilter = (fitments) => {
    let fitmentFilter: VehicleFilter = {};

    fitments.forEach((fitment) => {
        if (!['Universal', 'universal'].includes(fitment)) {
            const fitmentDetails = fitment.replace(/__/g, " ").split('_');
            let cylinders, liter;

            if (fitmentDetails[4] !== '*') {
                const engine = replaceSpaceByDoubleUnderscore(fitmentDetails[4]);
                cylinders = engine.split('__Cyl__')[0];
                liter = engine.split('__Cyl__')[1]?.slice(0, -1);
            }
            fitmentFilter = {
                year: fitmentDetails[0],
                make: fitmentDetails[1],
                model: fitmentDetails[2],
                ...(fitmentDetails[3] !== '*' ? { submodel: fitmentDetails[3] } : {}),
                cylinders,
                liter
            };
        }
    });

    return fitmentFilter?.year && fitmentFilter?.make && fitmentFilter?.model ? fitmentFilter : {};
};

const formatRefinements = (refinements: FacetType) => {
    const formattedRefinements = {}

    Object.keys(refinements).forEach((key: string) => {
        const refinementValues = (refinements[key]?.split('|') || []).filter(value => value)
        formattedRefinements[key] = refinementValues.map(value => decode(value || ''))
    })

    return formattedRefinements
}

const seoEncode = (content: string = ""): string => {
    let str: string = content.toString().trim().toLowerCase();

    str = str.replace(/l-r/g, "l-and-r");
    str = str.replace(/t-h/g, "t-and-h");
    str = str.replace(/b-g/g, "b-and-g");
    str = str.replace(/b-m/g, "b-and-m");
    str = str.replace(/k-n/g, "k-and-n");
    str = str.replace(/j-l/g, "j-and-l");
    str = str.replace(/-fs-/g, "-");
    str = str.replace(/-dot-/g, "");
    str = str.replace(/-qt-/g, "");
    str = str.replace(/-comma-/g, "");
    str = str.replace(/-openp-/g, "");
    str = str.replace(/-closep-/g, "");
    str = str.replace(/\.html/g, "");
    str = str.replace(/\/details/g, "");
    str = str.replace(/ & /g, "-and-");
    str = str.replace(/&/g, "-and-");
    str = str.replace(/_/g, "-");
    str = str.replace(/ /g, "-");
    str = str.replace(/\./g, "");
    str = str.replace(/\\'/g, "");
    str = str.replace(/,/g, "");
    str = str.replace(/\(/g, "");
    str = str.replace(/\)/g, "");
    str = str.replace(/---/g, "-");
    str = str.replace(/--/g, "-");
    str = str.replace(/\\"/g, "");
    str = str.replace(/\//g, "-");
    str = str.replace(/a---b/g, "a-and-b");
    str = str.replace(/apuro/g, "apa-uro");
    str = str.replace(/candm/g, "c-and-m");
    str = str.replace(/pop---lock/g, "pop-and-lock");
    str = str.replace(/vaip---vision/g, "vaip-vision");

    return str;
};

const encode = (text: string = ""): string => {
    let src: string = text.toString().trim();

    src = src.replace(/&/g, "-and-");
    src = src.replace(/,/g, "-comma-");
    src = src.replace(/\./g, "-dot-");
    src = src.replace(/\(/g, "-openp-");
    src = src.replace(/\)/g, "-closep-");
    src = src.replace(/\+/g, "-plus-");
    src = src.replace(/;/g, "-semi-");
    src = src.replace(/\//g, "-fs-");
    src = src.replace(/\s/g, "_");

    return src;
};

const formatProductUri = (
    vehicle: VehicleFilter,
    brand: string,
    part: string,
    sku: string
) => {
    let productUri = ''

    if (vehicle?.make) {
        productUri = `/details/${encode(
            vehicle.make
        )}/${encode(vehicle.model)}/${encode(
            brand
        )}/${encode(part)}/${vehicle.year
        }/${vehicle.submodel
            ? encode(vehicle.submodel) + "/"
            : ""
        }${vehicle.cylinders
            ? encode(vehicle.cylinders) + "_Cyl_" + encode(vehicle.liter) + "L" + "/"
            : ""
        }${sku.toUpperCase()}.html`

        return productUri
    }

    productUri = `/${seoEncode(part)}/${seoEncode(brand)}/${sku.toLowerCase()}`;
    return productUri
}

/**
Resolves the vehicle title based on the provided vehicleTitles and vehicle.
@param vehicleTitles - Object containing vehicles and coresponding title mappings.
@param vehicle - selected vehicle object
@returns The resolved vehicle title if vehicle fitment matches CIO vehicle_titles mapping, or null if no match is found.
*/
const resolveCIOVehicleTitle = (vehicleTitles: VehicleTitles, vehicle: VehicleFilter): string | null => {
    if (!vehicleTitles?.titles || !vehicleTitles?.vehicles) return null;
    const vehicleFitmentFilterData = createFitmentFilter(vehicle);
    const exactVehicleFitment = vehicleFitmentFilterData?.fitment?.length > 1
        ? vehicleFitmentFilterData.fitment[vehicleFitmentFilterData.fitment.length - 2]
        : null;
    if (!exactVehicleFitment) {
        return null;
    }

    const mappedVehicleKey = vehicleTitles.vehicles[exactVehicleFitment];
    if (!mappedVehicleKey) return null;

    const resolvedTitle = vehicleTitles.titles[mappedVehicleKey];
    if (!resolvedTitle) {
        return null;
    }
    return resolvedTitle;
};

const formatSkuTitle = (
    title: string,
    vehicle: VehicleFilter,
    isPrivateLabel: boolean,
    mfrNumber: string,
    vehicleTitles?: VehicleTitles
): string => {
    const resolvedTitle = resolveCIOVehicleTitle(vehicleTitles, vehicle);
    if (resolvedTitle) return resolvedTitle;
    let formattedTitle = title;
    const isVehicleLocked = vehicle?.year && vehicle?.make && vehicle?.model;

    if (!isPrivateLabel && !isVehicleLocked && !formattedTitle.includes(mfrNumber)) {
        formattedTitle = `${mfrNumber} ${title}`
    }
    return formattedTitle
}

const createFitnoteFitment = (vehicle: string) => {
    const vehicleSection = vehicle.replace(/__/g, ' ').split('_');
    let vehicleFitment = ''
    vehicleSection.forEach((section, index) => {
        if (section !== '*') {
            const sectionValue = section.replace(/ /g, '__')
            const lastPart = index !== vehicleSection.length - 1 && vehicleSection[index + 1] !== '*' ? '_' : ''
            vehicleFitment += sectionValue + lastPart
        }
    })

    return vehicleFitment
}

const generateURL = (query: object, routerPath: string): string => {
    const params = new URLSearchParams();

    const addParams = (obj, prefix = ''): void => {
        for (const [key, value] of Object.entries(obj)) {
            const paramKey = prefix ? `${prefix}[${key}]` : key;
            if (value == null) continue; // Handles both null and undefined

            if (typeof value === 'object') {
                addParams(value, paramKey);
            } else {
                params.append(paramKey, String(value));
            }
        }
    };

    addParams(query);

    const queryString = params.toString();
    return queryString ? `${routerPath}?${queryString}` : routerPath;
};

const getNLPSearchResponse = async (
    req: FastifyRequest<{ Querystring: SearchRequest }>,
    searchKeyWord: string,
    resultsPerPage: number,
    page: number,
    userParameters: UserParameters,
    doesQueryHaveYMM: boolean,
    postNullSearchCall: boolean
) => {
    const searchQuery = postNullSearchCall ? getNLPSearchQuery(req?.query?.vehicle, doesQueryHaveYMM, searchKeyWord) : searchKeyWord
    const force_index = req?.query?.force_index
    const constructorIO = constructorInstance(force_index);
    const nlpResponse = await constructorIO.search.getVoiceSearchResults(searchQuery, {
        resultsPerPage,
        page,
    },
    userParameters
    )
    if (process.env.ENABLE_CONSOLE_LOG === 'true') {
        console.log(`-- payload : { query:${searchQuery} resultsPerPage:${resultsPerPage} page:${page} } -- user parameters : ${JSON.stringify(userParameters)}`);
    }
    const { fitment } = nlpResponse.request.filters;
    req.query.vehicle = fitment ? createNLPFitmentFilter(fitment) : req.query.vehicle;
    req.query.q = nlpResponse?.request?.term ? encode(nlpResponse.request.term) : searchQuery
    const finalResponse = getFinalSearchResponse(req, nlpResponse, searchQuery, true, postNullSearchCall, userParameters, false, true);
    if (postNullSearchCall) {
        Logger.info(`Retry With NLP: Query -> ${req.url}`)
    }

    return finalResponse
}

const getNLPSearchQuery = (selectedVehicle: Vehicle, doesQueryHaveYMM: boolean, searchKeyWord: string) => {
    let selectedVehicleQuery = ""

    if (!doesQueryHaveYMM && selectedVehicle && Object?.keys(selectedVehicle)?.length >= 3) {
        selectedVehicleQuery = `${selectedVehicle?.year || ''} ${selectedVehicle?.make || ''} ${selectedVehicle?.model || ''}`

        if (selectedVehicle?.submodel) {
            selectedVehicleQuery += ` ${selectedVehicle.submodel}`
        }

        if (selectedVehicle?.cylinders && selectedVehicle?.liter) {
            selectedVehicleQuery += ` ${selectedVehicle.cylinders} Cyl ${selectedVehicle.liter}L`
        }
    }

    return `${selectedVehicleQuery} ${searchKeyWord}`
}

const isValidYear = (year: number) => {
    const currentYear = new Date().getFullYear();
    return year >= 1951 && year <= currentYear + 1;
};

const isYMMInQuery = (str: string) => {
    const regex = /\b(19[5-9]\d|20\d{2})\b/;
    const yearMatch = str.match(regex);
    if (yearMatch) {
        const year = parseInt(yearMatch[0]);
        return isValidYear(year) && /\b\w+\b.*\b\w+\b/.test(str);  // Check for at least two words
    }
    return false;
};
function getMatchedTerms(matchedTerms: string[]) {
    let entireMatchedTerm = ""
    if (matchedTerms && matchedTerms?.length > 0) {
        entireMatchedTerm = matchedTerms.join("");
    }

    return entireMatchedTerm
}

function encodeVehicleDetails(vehicleDetails: VehicleFilter) {
    const vehicle: Vehicle = {
        year: vehicleDetails.year,
        make: encode(vehicleDetails.make),
        model: encode(vehicleDetails.model)
    }

    if (vehicleDetails?.submodel) {
        vehicle.submodel = encode(vehicleDetails.submodel)
    }
    if (vehicleDetails?.engine) {
        vehicle.engine = encode(vehicleDetails.engine)
    }

    return vehicle
}

function getUserSegment(vehicle?: Vehicle) {
    const segments = [];
    if (vehicle?.make && EURO_BRANDS.includes(decode(vehicle.make))) {
        segments.push("euro")
    }

    return segments
}

export {
    searchDataMapper,
    refinementMapping,
    filterMapper,
    getSortingDetails,
    getFinalSearchResponse,
    createFitmentFilter,
    createNLPFitmentFilter,
    formatRefinements,
    seoEncode,
    encode,
    generateURL,
    getNLPSearchResponse,
    isYMMInQuery,
    formatProductUri,
    formatSkuTitle,
    encodeVehicleDetails,
    getUserSegment
}