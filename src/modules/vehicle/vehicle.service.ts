import { FastifyRequest } from "fastify";
import constructorIO from "../../utils/helpers/constructorInstance";
import { QueryType, VehicleFilter } from "./vehicle.types";
import { BrowseResultData } from "@constructor-io/constructorio-node/src/types";

const vehicleHandler = async (
    req: FastifyRequest<{ Querystring: QueryType }>
) => {
    try {
        const { filterName, filterValue, section } = makeVehicleFilter(req.query);

        const constructorData = await constructorIO.browse.getBrowseResults(
            filterName,
            filterValue,
            { section: section, resultsPerPage: 100 }
        );

        let results: Partial<BrowseResultData>[] | undefined =
      constructorData?.response?.results;

        results = results?.map((years: any) => years.value);

        return {
            _callstatus: {
                response_time: "string",
            },
            _payload: {
                result: {
                    [req.query.op]: {
                        value: results?.join("|"),
                    },
                },
                format: "string",
                method: "string",
            },
        };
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

    if (op === "getYears") {
        return { filterName: "fitment", filterValue: "all", section: "Years" };
    }

    if (op === "getMakes" && year) {
        return { filterName: "years", filterValue: year, section: "Makes" };
    }

    if (op === "getModels" && year && make && !model) {
        return {
            filterName: "years_makes",
            filterValue: `${year}_${make}`,
            section: "Models",
        };
    }

    if (op === "getSubmodels" && year && make && model && !submodel) {
        return {
            filterName: "years_makes_models",
            filterValue: `${year}_${make}_${model}`,
            section: "Submodels",
        };
    }

    if (op === "getEngines" && year && make && model && submodel) {
        return {
            filterName: "years_makes_models_submodels",
            filterValue: `${year}_${make}_${model}_${submodel}`,
            section: "Engines",
        };
    }

    throw new Error("Invalid operation or missing parameters");
};

export default vehicleHandler;
