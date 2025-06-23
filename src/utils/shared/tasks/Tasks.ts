import { PARTIAL_CONTENT } from 'http-status-codes';
import _ from 'lodash';
import { BadRequestError } from '../errors/index';
import TaskError from '../errors/classes/TaskError';
import { compositeErrorHandler } from '../errors/handlers';
import Logger from '../core/Logger';

export default class Tasks {
    fields: string[];
    params: { domain?, pageType?, widgets?, product?, pageData?, vehicle?, bot?, abCrossSell?, abSkuMapping?, canonicalUri?, uri?, br?, cloudinaryAssets?, section?};
    locals?;
    map: {
        widgets?, featureConfig?, meta?, pageType?, canonicalUri?, breadcrumbs?, header?, headings?, selectedAttributes?,
        productDetails?, vehicleFitments?, videos?, questions?, reviews?, articles?, structuredData?, navigationCategories?, years?
    };
    srvcs: object
    constructor(fields, params) {
        this.fields = fields;
        this.params = params;
        this.locals = {};
        this.map = this.initMap({
            canonicalUri: 'canonicalUri',
            breadcrumbs: 'breadcrumbs',
            header: ['header', 'meta'],
            headings: ['header', 'meta'],
            selectedAttributes: 'selectedAttributes',
            productDetails: ['productDetails', 'kitData', 'setKitData', 'upsellProducts', 'recommendedProducts'],
            vehicleFitments: 'vehicleFitments',
            videos: 'videos',
            questions: 'questions',
            reviews: 'reviews',
            articles: 'articles',
            structuredData: [
                'breadcrumbs',
                'productDetails',
                'ratings',
                'meta',
                'isOOS',
                'kitData',
                'setKitData',
                'upsellProducts',
                'recommendedProducts',
            ],
        });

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
        if (!_.isArray(this.fields) && (this as any).fields.some(e => typeof e != 'string')) {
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



        if (!methodList.length) throw new BadRequestError('Fields and section parameter is missing');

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
