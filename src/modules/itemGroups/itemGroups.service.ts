import { FastifyRequest } from "fastify";
import constructorIO from "../../utils/helpers/constructorInstance";
import { IQuerystring } from "./itemGroups.type";
import { subCategoryDataMapper } from "./itemGroups.helpers";


const browsGroupsHandler = async(req: FastifyRequest<{Querystring: IQuerystring}>) => {
    try{
            const constructorData = await constructorIO.browse.getBrowseGroups({
                filters: {
                    group_id: req.query.topLevel
                },
                fmtOptions: {
                    groups_max_depth: 5
                }
            });
            return subCategoryDataMapper(req,constructorData);
        }catch (error: any) {
    throw new Error(error);
}

   
}

  
export {
    browsGroupsHandler}