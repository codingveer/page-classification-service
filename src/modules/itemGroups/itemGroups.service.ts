import { FastifyRequest } from "fastify";
import { IQuerystring } from "./itemGroups.type";
import { subCategoryDataMapper } from "./itemGroups.helpers";
import { constructorInstance } from "../../utils/helpers/constructorInstance";
const browsGroupsHandler = async(req: FastifyRequest<{Querystring: IQuerystring}>) => {
    try{
        const key  = process.env.CONSTRUCTOR_API_KEY
        console.log(key)
        const coInstance = constructorInstance(key);
        const constructorData = await coInstance.browse.getBrowseGroups({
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
export default browsGroupsHandler