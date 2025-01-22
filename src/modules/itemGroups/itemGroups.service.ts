import { FastifyRequest } from "fastify";
import { IQuerystring } from "./itemGroups.type";
import { subCategoryDataMapper } from "./itemGroups.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { getUserParameters, getXCtrValues } from "../../utils/helpers";
import { createFitmentFilter, getUserSegment } from "../search/search.helpers";
import { VehicleFilter } from "../recommendation/recommendation.type";

const browsGroupsHandler = async (req: FastifyRequest<{ Querystring: IQuerystring }>, vehicleNode?: VehicleFilter) => {
    const userParameters = getUserParameters(req)
    const force_index = req?.query?.force_index
    const constructorIO = constructorInstance(force_index);
    const vehicle = req?.query?.vehicle ?? vehicleNode;
    const fitmentFilter = vehicle ? createFitmentFilter(vehicle) : {}
    const topLevelCategory = req?.query?.topLevel ?? ''
    // categoryLevel VALUE WILL BE 1 IN CASE OF VEHICLE LANDING PAGE 
    const categoryLevel = topLevelCategory + `${req.query?.secondLevel ? '>' + req.query.secondLevel : ''}` || '1'
    const { userAgent } = getXCtrValues(req)
    const segmentInfo = getUserSegment(req.query?.vehicle)

    if (!vehicle) {
        const constructorData = await constructorIO.browse.getBrowseGroups({
            filters: {
                ...(categoryLevel ? { group_id: categoryLevel } : {}),
                wholesale: req.query.wos == 'true' ? 1 : 0
            },
            fmtOptions: {
                groups_max_depth: 2
            },
            ...(segmentInfo?.isValid ? segmentInfo?.segment : {})
        },
        userParameters
        );
        if (process.env.ENABLE_CONSOLE_LOG === 'true') {
            console.log(`-- payload:{ filters:{group_id:${req.query.topLevel} wholesale:${req.query.wos == 'true' ? 1 : 0}} fmtOptions:{groups_max_depth:2}} -- user parameters : ${JSON.stringify(userParameters)}, userAgentFromCookie: ${userAgent}, userAgentFromHeader: ${req.headers['user-agent']}`);
        }

        const categoryPart = subCategoryDataMapper(req, constructorData);
        return { ...categoryPart, userParameters }
    } else {
        const constructorData = await constructorIO.browse.getBrowseResults('group_id', categoryLevel,
            {
                resultsPerPage: 1,
                filters: { ...fitmentFilter, wholesale: req.query.wos == 'true' ? 1 : 0 },
                fmtOptions: {
                    groups_max_depth: categoryLevel === '1' ? 2 : 1,
                    facet_groups_limit: 0
                },
                ...(segmentInfo?.isValid ? segmentInfo?.segment : {})
            },
            userParameters
        );
        if (process.env.ENABLE_CONSOLE_LOG === 'true') {
            console.log(`-- payload:{ resultsPerPage:200 fmtOptions:{groups_max_depth: 1}  -- user parameters : ${JSON.stringify(userParameters)}, userAgentFromCookie: ${userAgent}, userAgentFromHeader: ${req.headers['user-agent']}`);
        }

        const categoryPart = subCategoryDataMapper(req, constructorData);
        return { ...categoryPart, userParameters }
    }
}

export default browsGroupsHandler