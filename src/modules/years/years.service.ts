import BaseController from '../../utils/shared/BaseController';
import vehicleHandler from "../vehicle/vehicle.service";
import operationKeys from '../../utils/shared/configs/services/operation-keys';
import { QueryType } from '../vehicle/vehicle.types';
import { FastifyRequest } from 'fastify';

export default class YearsController extends BaseController {

    /**
   * Aggregate api responses for Search.
   *
   * @param Object $request
   * @param Object $response
   * @access public
   * @return Object
   */
    async search(req: FastifyRequest) {
        return await this.productDiscoveryGetYears(req);
    }

    productDiscoveryGetYears(req: FastifyRequest) {
        req.query = { op: operationKeys.GET_YEARS, pipeDelimited: 1 }
        return vehicleHandler(req as FastifyRequest<{ Querystring: QueryType }>)
            .then((data) => {
                let years: number[] | string[] = data._payload.result.getYears.value ? (data._payload.result.getYears.value as string).split('|') : [];
                years = years.map(str => parseInt(str));
                return { years };
            });
    }
}
