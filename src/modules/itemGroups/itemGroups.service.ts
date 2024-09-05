import { FastifyRequest } from "fastify";
import { IQuerystring } from "./itemGroups.type";
import { subCategoryDataMapper } from "./itemGroups.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { getUserParameters } from "../../utils/helpers";

const browsGroupsHandler = async (req: FastifyRequest<{ Querystring: IQuerystring }>) => {
    const userParameters = getUserParameters(req)
    const key = process.env.CONSTRUCTOR_STAGE_API_KEY ?? ''
    const coInstance = constructorInstance(key);
    if (!req.query.vehicle) {
        const constructorData = await coInstance.browse.getBrowseGroups({
            filters: {
                group_id: req.query.topLevel,
                wholesale: req.query.wos == 'true' ? 1 : 0
            },
            fmtOptions: {
                groups_max_depth: 5
            }
        },
            userParameters
        );
        return subCategoryDataMapper(req, constructorData);
    } else {
        const filterValue = makeVehicleFilter(req.query);
        const constructorData = await coInstance.browse.getBrowseResults('group_id', '1',
            {
                resultsPerPage: 200,
                filters: { fitment: [filterValue, 'universal'], wholesale: req.query.wos == 'true' ? 1 : 0 },
                fmtOptions: {
                    groups_max_depth: 100
                }

            },
            userParameters
        );
        return subCategoryDataMapper(req, constructorData);
    }
}
const makeVehicleFilter = (queryString: IQuerystring) => {
    const {
        vehicle: { year = '', make = '', model = '' } = {},
    } = queryString;
    if (year && make && model) {
        return formatFilterValue(`${year}_${make}_${model}`)
    }
}

//Replace spaces with underscores "_"
const formatFilterValue = (filterValue: string) => filterValue.replace(/ /g, "_");
export default browsGroupsHandler