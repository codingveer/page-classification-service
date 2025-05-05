import _ from 'lodash';
import Meta from '../Meta';
import StrapiWidget from '../StrapiWidget';
import Tasks from './Tasks';

export default class CommonTasks extends Tasks {
    declare srvcs: { meta?, vehicle?, category?, featureConfig?, strapi?}
    constructor(fields, params) {

        super(fields, params);

        this.srvcs = {
            meta: new Meta(),
        };

        this.map = {
            meta: 'meta',
            navigationCategories: 'navigationCategories',
            pageType: 'pageType',
            canonicalUri: 'canonicalUri',
        };
    }

    meta() {
        const { domain, pageType } = this.params;
        const meta = this.srvcs.meta.setDomain(domain);

        return meta.getByPage(pageType);
    }

    navigationCategories() {
        const { domain } = this.params;
        const categories = this.srvcs.category.setDomain(domain);
        const topCategories = categories.getElsCategory();

        return topCategories;
    }

    pageType() {
        return Promise.resolve(this.params.pageType);
    }

    canonicalUri() {
        const { canonicalUri, uri } = this.params;

        return Promise.resolve(canonicalUri || uri || null);
    }
}
