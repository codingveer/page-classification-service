import { FastifyRequest } from "fastify";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { AllowedOpKeys, QueryType, SectionOptions, VehicleBrowseFilterNames, VehicleFilter, YearsQuery } from "./vehicle.types";
import { GetBrowseResultsResponse } from "@constructor-io/constructorio-node/src/types";
import recordExecutionTime from "../../utils/helpers/recordExecutionTime";
import { capitalizeFirstLetter, getUserParameters } from "../../utils/helpers";
import operationalKeys from "../../utils/shared/operationalKeys";
import { SearchRequest } from "../search/search.type";

const vehicleHandler = async (
    req: FastifyRequest<{ Querystring: QueryType | SearchRequest }>
) => {
    // Inject timer to compute vehicle query execution time
    const userParameters = getUserParameters(req)
    const injectTimer = recordExecutionTime();
    const { filterName, filterValue, section, sortBy, sortOrder } = makeVehicleFilter(req.query as QueryType);

    const CIO = constructorInstance('vehicle');
    const constructorData = await CIO.browse.getBrowseResults(
        filterName,
        filterValue,
        { section: section, resultsPerPage: 200, sortBy, sortOrder },
        userParameters
    );
    if (process.env.ENABLE_CONSOLE_LOG === 'true') {
        const filters={ section: section, resultsPerPage: 200, sortBy, sortOrder }
        console.log(`-- payload : { filterName:${filterName} filterValue:${filterValue} filters:${JSON.stringify(filters)} } -- user parameters : ${JSON.stringify(userParameters)}`);
    }
    //Calculate time taken for execution
    const { vehicleQueryExecutionTime } = injectTimer("vehicleQueryExecutionTime");

    const formattedResponse = formatVehicleResponse(req as FastifyRequest<{ Querystring: QueryType }>, constructorData, vehicleQueryExecutionTime);

    return formattedResponse;
};

const makeVehicleFilter = (queryString: QueryType): VehicleFilter => {
    const {
        op,
        vehicle: { year = '', make = '', model = '', submodel = '' } = {},
    } = queryString;

    if (!year && !make && !model && !submodel) {
        const section = capitalizeFirstLetter(op.split('get')[1])// ex: getSubModels => result: Submodels
        return {
            filterName: VehicleBrowseFilterNames.fitment,
            filterValue: "all",
            section: section,
            sortBy: "item_name",
            sortOrder: op === operationalKeys.GET_YEARS ? "descending" : "ascending"
        };
    }

    switch (op) {
        case AllowedOpKeys.getYears:
            return {
                filterName: VehicleBrowseFilterNames.fitment,
                filterValue: "all",
                section: SectionOptions.Years,
                sortBy: "item_name",
                sortOrder: "descending"
            };
        case AllowedOpKeys.getMakes:
            return {
                filterName: VehicleBrowseFilterNames.years,
                filterValue: formatFilterValue(year),
                section: SectionOptions.Makes,
                sortBy: "item_name",
                sortOrder: "ascending"
            };
        case AllowedOpKeys.getModels:
            return {
                filterName: VehicleBrowseFilterNames.years_makes,
                filterValue: formatFilterValue(`${year}_${make}`),
                section: SectionOptions.Models,
                sortBy: "item_name",
                sortOrder: "ascending"
            };
        case AllowedOpKeys.getSubModels:
            return {
                filterName: VehicleBrowseFilterNames.years_makes_models,
                filterValue: formatFilterValue(`${year}_${make}_${model}`),
                section: SectionOptions.Submodels,
                sortBy: "item_name",
                sortOrder: "ascending"
            };
        case AllowedOpKeys.getEngines:
            return {
                filterName: VehicleBrowseFilterNames.years_makes_models_submodels,
                filterValue: formatFilterValue(`${year}_${make}_${model}_${submodel}`),
                section: SectionOptions.Engines,
                sortBy: "item_name",
                sortOrder: "ascending"
            };
        default:
            throw new Error("Invalid operation or missing parameters");
    }
};

const formatFilterValue = (filterValue: string) => filterValue.replace(/ /g, "__").toLowerCase();

const formatVehicleResponse = (
    req: FastifyRequest<{ Querystring: QueryType }> | YearsQuery,
    constructorData: GetBrowseResultsResponse,
    response_time: string
) => {
    const { pipeDelimited = 1, op } = req.query;

    const vehicleResults = constructorData?.response?.results || [];

    let mappedValues: object[] | string;

    if (pipeDelimited) {
        mappedValues = vehicleResults.map(res => res.value).join("|");
    } else {
        mappedValues = vehicleResults.map(res => ({
            [op.substring(3, op.length - 1).toLowerCase()]: res.value
        }));
    }

    return {
        _callstatus: { response_time },
        _payload: {
            result: {
                [op]: { value: mappedValues }
            },
            format: "json",
            method: req.method
        }
    };
};

export default vehicleHandler;
