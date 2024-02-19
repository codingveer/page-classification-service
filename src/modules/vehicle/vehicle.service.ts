import { FastifyRequest } from "fastify";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { AllowedOpKeys, QueryType, SectionOptions, VehicleBrowseFilterNames, VehicleFilter } from "./vehicle.types";
import { GetBrowseResultsResponse } from "@constructor-io/constructorio-node/src/types";
import recordExecutionTime from "../../utils/helpers/recordExecutionTime";
import { capitalizeFirstLetter } from "../../utils/helpers";

const vehicleHandler = async (
    req: FastifyRequest<{ Querystring: QueryType }>
) => {
    try {
        // Inject timer to compute vehicle query execution time
        const injectTimer = recordExecutionTime();
        const { filterName, filterValue, section } = makeVehicleFilter(req.query);

        const CIO = constructorInstance(process.env.CONSTRUCTOR_VEHICLE_API_KEY || 'key_EAgI680RVl4w8C4T');
        // debugger
        const constructorData = await CIO.browse.getBrowseResults(
            filterName,
            filterValue,
            { section: section, resultsPerPage: 200 }
        );

        //Calculate time taken for execution
        const { vehicleQueryExecutionTime } = injectTimer("vehicleQueryExecutionTime");

        const formattedResponse = formatVehicleResponse(req, constructorData, vehicleQueryExecutionTime);

        return formattedResponse;
    } catch (error: any) {
        throw new Error(error);
    }
};

const makeVehicleFilter = (queryString: QueryType): VehicleFilter => {
    const preprocessedQueryString = {
        op: queryString.op,
        vehicle: {
            year: queryString["vehicle[year]"],
            make: queryString["vehicle[make]"],
            model: queryString["vehicle[model]"],
            submodel: queryString["vehicle[submodel]"],
        },
    };
    const {
        op,
        vehicle: { year, make, model, submodel },
    } = preprocessedQueryString;

    if (!year && !make && !model && !submodel) {
        const section = capitalizeFirstLetter(op.split('get')[1])// ex: getSubModels => result: Submodels
        return { filterName: VehicleBrowseFilterNames.fitment, filterValue: "all", section: section };
    }

    switch (op) {
        case AllowedOpKeys.getYears:
            return {
                filterName: VehicleBrowseFilterNames.fitment,
                filterValue: "all",
                section: SectionOptions.Years,
            };
        case AllowedOpKeys.getMakes:
            return {
                filterName: VehicleBrowseFilterNames.years,
                filterValue: formatFilterValue(year),
                section: SectionOptions.Makes,
            };
        case AllowedOpKeys.getModels:
            return {
                filterName: VehicleBrowseFilterNames.years_makes,
                filterValue: formatFilterValue(`${year}_${make}`),
                section: SectionOptions.Models,
            };
        case AllowedOpKeys.getSubModels:
            return {
                filterName: VehicleBrowseFilterNames.years_makes_models,
                filterValue: formatFilterValue(`${year}_${make}_${model}`),
                section: SectionOptions.Submodels,
            };
        case AllowedOpKeys.getEngines:
            return {
                filterName: VehicleBrowseFilterNames.years_makes_models_submodels,
                filterValue: formatFilterValue(`${year}_${make}_${model}_${submodel}`),
                section: SectionOptions.Engines,
            };
        default:
            throw new Error("Invalid operation or missing parameters");
    }
};

//Replace spaces with double underscores "__"
const formatFilterValue = (filterValue: string) => filterValue.replace(/ /g, "__").toLowerCase();

const formatVehicleResponse = (
    req: FastifyRequest<{ Querystring: QueryType }>,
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
