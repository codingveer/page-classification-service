import {browseGroupsContoller} from './itemsGroups.controller'
import { SubCategorySchema} from './itemsGroups.schema'

const browseGroupsOptions = {
    schema: SubCategorySchema,
    handler: browseGroupsContoller
}
export {
    browseGroupsOptions,
}
