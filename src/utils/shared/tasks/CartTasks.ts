import { unset } from 'lodash';
import CommonTasks from './CommonTasks';
import Meta from '../Meta';
import StrapiWidget from '../StrapiWidget';

export default class CartTasks extends CommonTasks {

    constructor(fields, params) {
        super(fields, params);

        this.srvcs = {
            strapi: new StrapiWidget() as any,
            meta: new Meta(),
        };

        this.map = {
            widgets: 'widgets',
            meta: 'meta',
            pageType: 'pageType',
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
            .then((result: []) => {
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

        return meta.getByPage('basket');
    }

    pageType() {
        return Promise.resolve(this.params.pageType);
    }
}
