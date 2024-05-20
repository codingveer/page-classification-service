import navigationController from "./compositeNavigationCategory.controller"
import compositeNavigationMiddleware from "./middleware"

const navigationCategoryOptions = {
    preHandler: [compositeNavigationMiddleware],
    handler: navigationController
}

export {
    navigationCategoryOptions
}