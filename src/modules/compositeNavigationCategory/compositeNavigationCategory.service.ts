import { StatusCodes } from 'http-status-codes';
import CommonTasks from '../../utils/tasks/CommonTasks';
import BaseController from '../../utils/shared/BaseController';

export default class NavigationController extends BaseController {
  async navCategories(request, response) {
    const tasks = new CommonTasks(['navigationCategories'], {
      domain: this.getDomain(request),
    });
    console.log('here'+request)
    let result = null;
    const { category } = request.params;
    const { navigationCategories: categories } = await tasks.exec();

    if (categories) {
      const { error } = categories;

      if (error) {
        return response.withError(error.message, error.code);
      }

      categories.some((data) => {
        const isMatch = data.link === `/${category}`;
        if (isMatch) result = data;

        return isMatch;
      });
    }

    if (!result) {
      return response.withError('Resource not found', StatusCodes.NOT_FOUND);
    }

    return response.withData(result);
  }
}
