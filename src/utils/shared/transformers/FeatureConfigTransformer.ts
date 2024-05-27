import _ from 'lodash';

const CONFIG_KEY = 'config_';

export default class FeatureConfigTransformer {
    getConfigurations(data) {
        const transformedData = {};

        Object.keys(data)
            .filter(key => key.startsWith(CONFIG_KEY))
            .forEach((key) => {
                const cleanKey = key.replace(CONFIG_KEY, '');
                const tokens = cleanKey.split('_');
                const featureKey = _.get(tokens, '0', '');
                const configKey = tokens.slice(1).join('_');

                if (tokens.length < 2) return;

                _.set(transformedData, `${featureKey}.${configKey}`, _.get(data, key));
            });

        return transformedData;
    }
}
