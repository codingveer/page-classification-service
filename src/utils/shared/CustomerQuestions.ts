import _, { get, toUpper } from 'lodash';
import { stringify } from 'qs';
import { EXPECTATION_FAILED } from 'http-status-codes';
// import allSettled from 'promise.allsettled';
import ApiService from './ApiService';
import timeouts from './configs/timeouts';
import { urls, turnto } from './configs/services';
import CustomerQuestionsTransformer from './transformers/CustomerQuestionsTransformer';
import { killSwitch } from './configs/services/questions';
import { CustomerQuestionsError } from '../shared/errors/CustomerQuestionsError';
import { compositeErrorHandler } from './errors/handlers';


export default class CustomerQuestions extends ApiService {
    transformer: CustomerQuestionsTransformer;
    constructor() {
        super();
        this.http = this._getClient(timeouts.TURNTO);
        this.transformer = new CustomerQuestionsTransformer();
    }

    /**
   * Get reviews for given product IDs
   *
   * @param {String} productId
   * @param {String} uri
   *
   * @returns {Object<Promise>}
   */
    getQuestions(pid, uri) {
        const limit = turnto.QUESTIONS_LIMIT;

        const fn = () => new Promise((resolve, reject) => {
            const opt = {
                headers: { Authorization: `Bearer ${turnto.KEY}` },
                timeout: timeouts.TURNTO,
            };
            const params = stringify({
                sku: pid,
                publishedOnly: true,
                limit,
                sort: 'upVotes:desc,answerCount:desc,dateCreated:desc',
            }, { encode: false });

            this.http.get(`${turnto.URL}${urls.CUSTOMER_QUESTIONS}?${params}`, opt)
                .then((result) => {
                    const data = get(result, 'data.questions', []);
                    resolve(this.transformer.transformData(data));
                }).catch(err => reject(
                    new CustomerQuestionsError(
                        err.code || EXPECTATION_FAILED,
                        err.message || 'Unable to process the request.',
                        {},
                        {
                            params,
                            uri,
                        },
                    ),
                ));
        });
        return fn()
    }

    /**
   * Get reviews for given product IDs
   *
   * @param {Array} data
   * @param {String} pageType
   *
   * @returns {Object<Promise>}
   */
    getAggregatedQuestions(data, pageType = '', limit = 3) {
        const { QUESTIONS } = killSwitch;
        const list = [];
        const qnaPromises = [];
        const productsClone = _.cloneDeep(data);
        const products = _.get(productsClone, 'items', []);
        const productsSelected = _.slice(_.reverse(products), 0, limit);
        const isEnabled = get(QUESTIONS, toUpper(pageType), false);

        if (!isEnabled) {
            return [];
        }

        _.each(productsSelected, (product) => {
            const id = _.get(product, 'id');
            const sku = _.get(product, 'sku');
            const productUri = _.get(product, 'productUri');
            const pricing = _.get(product, 'pricing');
            const imageUrl = _.get(product, 'productImageUrl');
            const skuTitle = _.get(product, 'skuTitle');

            list.push(
                {
                    id,
                    sku,
                    productUri,
                    imageUrl,
                    pricing,
                    skuTitle,
                },
            );

            qnaPromises.push(this.getQuestions(id, `/${sku}`));
        });

        return new Promise((resolve, reject) => {
            Promise.all(qnaPromises)
                .then((results) => {
                    const qna = this.transformer.transformAggregatedQuestions(results, list);
                    resolve(qna);
                }).catch(error => reject(
                    new CustomerQuestionsError(
                        error.code || EXPECTATION_FAILED,
                        error.message || 'Unable to process the request.',
                        {},
                        {},
                    ),
                ));
        }).catch(compositeErrorHandler);
    }


    hasProperty(data, property) {
        return _.has(data, property);
    }

    validateSchema(data) {
        let valid = true;
        _.each(data, (validateData) => {
            if (!this.hasProperty(validateData, 'link')) {
                valid = false;

                return valid;
            }

            if (!this.hasProperty(validateData, 'title')) {
                valid = false;

                return valid;
            }

            if (!this.hasProperty(validateData, 'user')) {
                valid = false;

                return valid;
            }

            if (!this.hasProperty(validateData, 'text')) {
                valid = false;

                return valid;
            }

            const isValid = this.validateAnswersUser(get(validateData, 'answers', ''));
            if (!isValid) {
                valid = false;

                return false;
            }

            return true;
        });

        return valid;
    }


    validateAnswersUser(answers) {
        let valid = true;
        _.each(answers, (answer) => {
            const user = get(answer, 'user');
            if (!_.isString(user)) {
                valid = false;

                return false;
            }

            return true;
        });

        return valid;
    }

    getQuestionPdp(pid, uri) {
        const getQuestionData = new Promise((resolve, reject) => {
            this.getQuestions(pid, uri)
                .then(async (result) => {
                    const isValid = this.validateSchema(result);

                    if (isValid) {
                        resolve(result);
                    } else {
                        resolve(this.transformer.transformData(result));
                    }
                })
                .catch(error => reject(error));
        });

        return getQuestionData;
    }


    getMany(pid = [], productUri = []) {
        return new Promise((resolve, reject) => {
            const qnaPromises = [];

            _.each(pid, (id, index) => {
                qnaPromises.push(this.getQuestionPdp(id, productUri[index]));
            });

            Promise.allSettled(qnaPromises)
                .then((results) => {
                    const error = _.filter(results, { status: 'rejected' });
                    const data = _.filter(results, { status: 'fulfilled' });
                    const final = [];

                    _.each(data, (dat) => {
                        const item = _.get(dat, 'value');
                        final.push(item);
                    });


                    const formatted = this.transformer.transformQALazyload(final, pid);
                    const errorObject = _.get(error, '[0].reason');
                    const customError = _.size(error) ? new CustomerQuestionsError(
                        errorObject.code,
                        errorObject.message,
                        { partial: formatted },
                        {},
                    ) : undefined;


                    if (customError) {
                        reject(customError);
                    } else {
                        resolve(formatted);
                    }
                });
        });
    }
}
