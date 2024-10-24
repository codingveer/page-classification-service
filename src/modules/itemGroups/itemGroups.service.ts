import { FastifyRequest } from "fastify";
import { IQuerystring } from "./itemGroups.type";
import { subCategoryDataMapper } from "./itemGroups.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { getUserParameters } from "../../utils/helpers";
import { createFitmentFilter } from "../search/search.helpers";

const browsGroupsHandler = async (req: FastifyRequest<{ Querystring: IQuerystring }>) => {
    const userParameters = getUserParameters(req)
    const force_index = req?.query?.force_index
    const constructorIO = constructorInstance(force_index);
    const fitmentFilter = req?.query?.vehicle ? createFitmentFilter(req.query.vehicle) : {}
    if (!req.query.vehicle) {
        const constructorData = await constructorIO.browse.getBrowseGroups({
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
        if (process.env.ENABLE_CONSOLE_LOG === 'true') {
            console.log(`-- payload:{ filters:{group_id:${req.query.topLevel} wholesale:${req.query.wos == 'true' ? 1 : 0}} fmtOptions:{
            groups_max_depth:5
        }} -- user parameters : ${JSON.stringify(userParameters)}`);
        }
        return subCategoryDataMapper(req, constructorData);
    } else {
        const constructorData = await constructorIO.browse.getBrowseResults('group_id', '1',
            {
                resultsPerPage: 200,
                filters: { ...fitmentFilter, wholesale: req.query.wos == 'true' ? 1 : 0 },
                fmtOptions: {
                    groups_max_depth: 100
                }

            },
            userParameters
        );
        if (process.env.ENABLE_CONSOLE_LOG === 'true') {
            console.log(`-- payload:{ resultsPerPage:200 fmtOptions:{groups_max_depth: 100}  -- user parameters : ${JSON.stringify(userParameters)}`);
        }
        return subCategoryDataMapper(req, constructorData);
    }
}

export default browsGroupsHandler