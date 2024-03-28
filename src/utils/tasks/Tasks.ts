import { PARTIAL_CONTENT } from 'http-status-codes';
import _ from 'lodash';
//import { BadRequestError} from '../shared/errors';
import TaskError from '../shared/errors/classes/TaskError';
import { compositeErrorHandler } from '../shared/errors/handlers';
import Logger from '../shared/core/Logger';

export default class Tasks {
  fields: any;
  params: any;
  locals: any;
  srvcs: any;
  map: any;
  constructor(fields, params) {
    this.fields = fields;
    this.params = params;
    this.locals = {};
  }

  initSrvcs(routeSpecSrvcs) {
    return _.assign({}, this.srvcs, routeSpecSrvcs);
  }

  initMap(routeSpecMap) {
    return _.assign({}, this.map, routeSpecMap);
  }

  _getMethods(field, methodList) {
    const methods = methodList.reduce((obj, methodName) => {
      let method = _.get(this, methodName, null);

      if (!methodName || !method) {
        method = () => undefined;
        Logger.error(new TaskError(
          `Undefined task for ${field}`,
          PARTIAL_CONTENT,
          PARTIAL_CONTENT,
        ));
      }

      return _.set(obj, methodName || field, method);
    }, {});

    return methods;
  }

  _isValid() {
    if (!_.isArray(this.fields) || this.fields.some(e => !_.isString(e))) {
      throw new TaskError('Fields must be array of non-empty string');
    }

    if (!_.isObject(this.params)) {
      throw new TaskError('Parameters must be an object');
    }
  }

  _initApiCalls() {
    const apiCalls = this.fields.reduce((obj, field) => {
      let methodList = _.get(this.map, field, null);
      methodList = !_.isArray(methodList) ? [methodList] : methodList;

      return _.assign(obj, this._getMethods(field, methodList));
    }, {});

    return apiCalls;
  }

  async exec() {
    this._isValid();

    const apiCalls = this._initApiCalls();
    const methodList = _.keys(apiCalls);

    if (!methodList.length) throw new TaskError('Fields and section parameter is missing');

    const promises = methodList.map((methodName) => {
      const method = apiCalls[methodName];

      return Promise.resolve(method.call(this))
        .catch(compositeErrorHandler);
    });

    const result = await Promise.all(promises);
    const data = methodList.reduce((obj, methodName, idx) => {
      _.set(obj, methodName, result[idx]);

      return obj;
    }, {});

    return data;
  }
}
