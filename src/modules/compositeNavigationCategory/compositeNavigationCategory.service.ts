import { StatusCodes } from 'http-status-codes';
import BaseController from '../../utils/shared/BaseController';
import browsGroupsHandler from '../itemGroups/itemGroups.service';
import { ResponseData } from './compositeNavigation.types';
export default class NavigationController extends BaseController {

    async navCategories(request, response) {
        let result = null;
        const { category } = request.params;
        const categories: ResponseData|any = await browsGroupsHandler(request);
        categories.navigationCategories.forEach(element => {
            const isMatch = element.link === `/${category}`;
            if (isMatch) result = element;

            return isMatch;
        });
        if (!result) {
            return response.withError('Resource not found', StatusCodes.NOT_FOUND);
        }

        return response.withData(result);
    }
}
