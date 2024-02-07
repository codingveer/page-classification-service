import { FastifyRequest } from "fastify";
import constructorIO from "../../utils/helpers/constructorInstance";
import { QueryType, SectionOptions, VehicleFilter } from "./vehicle.types";
import { BrowseResultData } from "@constructor-io/constructorio-node/src/types";
import recordExecutionTime from "../../utils/helpers/recordExecutionTime";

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
            { section: section, resultsPerPage: 100 }
        );

        // ConstructorIO does not return execution time. Therefore we calculate exe time.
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
        const section = op.substring(3); // ex: getMakes => result: Makes
        return { filterName: "fitment", filterValue: "all", section };
    }

    if (op === "getYears") {
        return {
            filterName: "fitment",
            filterValue: "all",
            section: SectionOptions.Years,
        };
    }

    if (op === "getMakes" && year) {
        return {
            filterName: "years",
            filterValue: year,
            section: SectionOptions.Makes,
        };
    }

    if (op === "getModels" && year && make) {
        return {
            filterName: "years_makes",
            filterValue: `${year}_${make}`,
            section: SectionOptions.Models,
        };
    }

    if (op === "getSubmodels" && year && make && model) {
        return {
            filterName: "years_makes_models",
            filterValue: `${year}_${make}_${model}`,
            section: SectionOptions.Submodels,
        };
    }

    if (op === "getEngines" && year && make && model && submodel) {
        return {
            filterName: "years_makes_models_submodels",
            filterValue: `${year}_${make}_${model}_${submodel}`,
            section: SectionOptions.Engines,
        };
    }

    throw new Error("Invalid operation or missing parameters");
};

const formatVehicleResponse = (
    req: FastifyRequest<{ Querystring: QueryType }>,
    constructorData: any,
    response_time: string
) => {
    const { pipeDelimited, op } = req.query;
    const _pipeDelimited: number =
        pipeDelimited !== undefined ? pipeDelimited : 1;

    const vehicleResults: Partial<BrowseResultData>[] | undefined =
        constructorData?.response?.results;
    let values: object[] | string
    if (_pipeDelimited === 1) {
        values = vehicleResults?.map((res: any) => res.value).join("|") || ''
    } else {
        const resultValues = vehicleResults?.map((res: any) => {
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
