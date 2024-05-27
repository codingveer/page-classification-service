import _ from 'lodash';
import queryString from 'qs';
import { INTERNAL_SERVER_ERROR } from 'http-status-codes';
import ApiService from './ApiService';
import Logger from './core/Logger';
import urls from './configs/services/urls';
import TIMEOUTS from './configs/timeouts';
import FeatureConfigurationError  from './errors/classes/api/FeatureConfigurationError';
import FeatureConfigTransformer from './transformers/FeatureConfigTransformer';

const PIMCORE_OBJECT = 'feature-configuration';

export default class FeatureConfig extends ApiService {
    transformer: FeatureConfigTransformer;
    /** @inheritdoc */
    constructor() {
        super();

        this.transformer = new FeatureConfigTransformer();
    }

    async get() {
        const query = {
            path: `/${this.domain}/${PIMCORE_OBJECT}`,
            apikey: process.env.PIMCORE_API_KEY,
        };

        const reqUrl = `${process.env.PIMCORE_API_URL}${urls.PIMCORE}/object/?${queryString.stringify(query, { encode: false })}`;
        const opt = {
            timeout: TIMEOUTS.FEATURE_CONFIG,
        };

        return this.http.get(reqUrl, opt)
            .then((response) => {
                const data = this.transformer.getConfigurations(_.get(response, 'data.data', {}));
                const objectNotFound = _.get(response, 'data.msg', false);

                if (objectNotFound) {
                    Logger.warn(`FeatureConfig[fetch]: ${objectNotFound}`);
                }

                return data;
            })
            .catch((error) => {
                Logger.error(new FeatureConfigurationError(
                    _.get(error, 'reponse.status', INTERNAL_SERVER_ERROR),
                    _.get(error, 'message', null),
                    {},
                    { url: reqUrl, options: opt },
                ));

                return {};
            });
    }
}
