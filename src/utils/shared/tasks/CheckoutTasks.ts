import { unset } from 'lodash';
import CommonTasks from './CommonTasks';
import Meta from '../Meta';
import FeatureConfig from '../FeatureConfig';
import StrapiWidget from '../StrapiWidget';

export default class CheckoutTasks extends CommonTasks {
 
    constructor(fields, params) {
        super(fields, params);

        this.srvcs = {
            strapi: new StrapiWidget(),
            meta: new Meta(),
            featureConfig: new FeatureConfig(),
        };

        this.map = {
            widgets: 'widgets',
            meta: 'meta',
            pageType: 'pageType',
            featureConfig: 'featureConfig',
        };
    }

    widgets() {
        const {
            domain,
            pageType,
            widgets,
        } = this.params;

        if (widgets) {
            return Promise.resolve(widgets);
        }

        const strapi = this.srvcs.strapi.setDomain(domain);

        return strapi.getByPage(pageType)
            .then((result:[]) => {
                const trimmed = result.map((widget) => {
                    unset(widget, 'aboveFold');
                    unset(widget, 'apiDetails.fields');

                    return widget;
                });

                return trimmed;
            });
    }

    meta() {
        const { domain } = this.params;
        const meta = this.srvcs.meta.setDomain(domain);

        return meta.getByPage('checkout');
    }

    pageType() {
        return Promise.resolve(this.params.pageType);
    }

    featureConfig() {
        const { domain } = this.params;
        const features = this.srvcs.featureConfig.setDomain(domain);

        return features.get();
    }
}
