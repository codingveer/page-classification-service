import {browseGroupsContoller} from './itemsGroups.controller'
//import getAllItemsMiddleware from './middleware/listAllItemGroups.controller'
import { SubCategorySchema} from './itemsGroups.schema'

const browseGroupsOptions = {
    schema: SubCategorySchema,
    //preHandler:getAllItemsMiddleware,
    handler: browseGroupsContoller
}
export {
    browseGroupsOptions,
}
