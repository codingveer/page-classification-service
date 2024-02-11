import { FastifyRequest } from "fastify";
import constructorIO from "../../utils/helpers/constructorInstance";
import { AllowedOpKeys, QueryType, SectionOptions, VehicleBrowseFilterNames, VehicleFilter } from "./vehicle.types";
import { BrowseResultData, GetBrowseResultsResponse } from "@constructor-io/constructorio-node/src/types";
import recordExecutionTime from "../../utils/helpers/recordExecutionTime";
import { capitalizeFirstLetter } from "../../utils/helpers";

const vehicleHandler = async (
    req: FastifyRequest<{ Querystring: QueryType }>
) => {
    try {
        // Inject timer to compute vehicle query execution time
        const injectTimer = recordExecutionTime();
        const { filterName, filterValue, section } = makeVehicleFilter(req.query);
        
        const constructorData = await constructorIO.browse.getBrowseResults(
            filterName,
            filterValue,
            { section: section, resultsPerPage: 200 }
        );
        
        //Calculate time taken for execution
        const { vehicleQueryExecutionTime } = injectTimer(
            "vehicleQueryExecutionTime"
        );

        return formatVehicleResponse(req, constructorData, vehicleQueryExecutionTime)
    } catch (error:any) {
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

    if (op === AllowedOpKeys.getYears) {
        return {
            filterName: VehicleBrowseFilterNames.fitment,
            filterValue: "all",
            section: SectionOptions.Years,
        };
    }

    if (op === AllowedOpKeys.getMakes && year) {
        return {
            filterName: VehicleBrowseFilterNames.years,
            filterValue: year,
            section: SectionOptions.Makes,
        };
    }

    if (op === AllowedOpKeys.getModels && year && make) {
        return {
            filterName: VehicleBrowseFilterNames.years_makes,
            filterValue: `${year}_${make}`.replace(/ /g, "_").toLowerCase(),
            section: SectionOptions.Models,
        };
    }

    if (op === AllowedOpKeys.getSubModels && year && make && model) {
        return {
            filterName: VehicleBrowseFilterNames.years_makes_models,
            filterValue: `${year}_${make}_${model}`.replace(/ /g, "_").toLowerCase(),
            section: SectionOptions.Submodels,
        };
    }

    if (op === AllowedOpKeys.getEngines && year && make && model && submodel) {
        return {
            filterName: VehicleBrowseFilterNames.years_makes_models_subModels,
            filterValue: `${year}_${make}_${model}_${submodel}`.replace(/ /g, "_").toLowerCase(),
            section: SectionOptions.Engines,
        };
    }

    throw new Error("Invalid operation or missing parameters");
};

const formatVehicleResponse = (
    req: FastifyRequest<{ Querystring: QueryType }>,
    constructorData: GetBrowseResultsResponse,
    response_time: string
) => {
    const { pipeDelimited, op } = req.query;
    const _pipeDelimited: number =
        pipeDelimited !== undefined ? pipeDelimited : 1;

    const vehicleResults: Partial<BrowseResultData>[] | undefined =
        constructorData?.response?.results;
    let values: object[] | string
    if (_pipeDelimited || _pipeDelimited == 1) {
        values = vehicleResults?.map((res) => res.value).join("|") || ''
    } else {
        const resultValues = vehicleResults?.map((res) => {
            return {
                [op.substring(3, op.length - 1).toLocaleLowerCase()]: res.value,
            };
        });
        values = resultValues || []
    }

    return {
        _callstatus: {
            response_time
        },
        _payload: {
            result: {
                [op]: {
                    value: values,
                },
            },
            format: "json",
            method: req.method,
        },
    };
};

export default vehicleHandler;
