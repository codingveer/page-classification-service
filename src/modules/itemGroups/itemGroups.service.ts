import { FastifyRequest } from "fastify";
import { IQuerystring } from "./itemGroups.type";
import { subCategoryDataMapper } from "./itemGroups.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
import { getUserParameters, getWholesaleFilter, getXCtrValues } from "../../utils/helpers";
import { createFitmentFilter, encodeVehicleDetails } from "../search/search.helpers";
import { VehicleFilter } from "../recommendation/recommendation.type";
import { getDecodedSelectedVehicle } from "../../utils/shared/core/helpers";

declare module 'fastify' {
    interface FastifyRequest {
        vehicleFilterAddedFromCookieForNav?: boolean;

    }
}

const browsGroupsHandler = async (req: FastifyRequest<{ Querystring: IQuerystring }>, vehicleNode?: VehicleFilter) => {
    const userParameters = getUserParameters(req)
    const force_index = req?.query?.force_index
    const constructorIO = constructorInstance(force_index);
    let vehicle = req?.query?.vehicle ?? vehicleNode;
    const topLevelCategory = req?.query?.topLevel ?? ''
    // categoryLevel VALUE WILL BE 1 IN CASE OF VEHICLE LANDING PAGE 
    const categoryLevel = topLevelCategory + `${req.query?.secondLevel ? '>' + req.query.secondLevel : ''}` || '1'
    const { userAgent } = getXCtrValues(req)

    const decodedSelectedVehicle = getDecodedSelectedVehicle(req)
    if (!vehicle && Object.keys(decodedSelectedVehicle)?.length) {
        vehicle = encodeVehicleDetails(decodedSelectedVehicle);
        req.query.vehicle = decodedSelectedVehicle;
        req.vehicleFilterAddedFromCookieForNav = true
    }
    const fitmentFilter = vehicle ? createFitmentFilter(vehicle) : {}

    if (!vehicle) {
        const constructorData = await constructorIO.browse.getBrowseGroups({
            filters: {
                ...(categoryLevel ? { group_id: categoryLevel } : {}),
                ...getWholesaleFilter(req.query?.wos)
            },
            fmtOptions: {
                groups_max_depth: 2
            },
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
                filters: {
                    ...fitmentFilter,
                    ...getWholesaleFilter(req.query?.wos)
                },
                fmtOptions: {
                    groups_max_depth: categoryLevel === '1' ? 2 : 1,
                    facet_groups_limit: 0
                }
            },
            userParameters
        );
        if (process.env.ENABLE_CONSOLE_LOG === 'true') {
            console.log(`-- payload:{ resultsPerPage:200 fmtOptions:{groups_max_depth: 1}  -- user parameters : ${JSON.stringify(userParameters)}, userAgentFromCookie: ${userAgent}, userAgentFromHeader: ${req.headers['user-agent']}`);
        }

        const categoryPart = subCategoryDataMapper(req, constructorData);
        return { ...categoryPart, userParameters  }
    }
}

export default browsGroupsHandler