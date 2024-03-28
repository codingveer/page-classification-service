import _ from 'lodash';
import Meta from '../shared/Meta';
import Vehicle from '../shared/Vehicle';
import Category from '../shared/Category';
import StrapiWidget from '../shared/StrapiWidget';
import Tasks from './Tasks';

export default class CommonTasks extends Tasks {

  constructor(fields, params) {
    super(fields, params);

    this.srvcs = {
      strapi: new StrapiWidget(),
      meta: new Meta(),
      vehicle: new Vehicle(),
      category: new Category(),
    };

    this.map = {
      widgets: 'widgets',
      meta: 'meta',
      navigationCategories: 'navigationCategories',
      years: 'years',
      pageType: 'pageType',
      canonicalUri: 'canonicalUri',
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
      .then((result) => {
        const trimmed = result.map((widget) => {
          _.unset(widget, 'aboveFold');
          _.unset(widget, 'apiDetails.fields');

          return widget;
        });

        return trimmed;
      });
  }

  meta() {
    const { domain, pageType } = this.params;
    const meta = this.srvcs.meta.setDomain(domain);

    return meta.getByPage(pageType);
  }

  years() {
    const { domain } = this.params;
    const vehicle = this.srvcs.vehicle.setDomain(domain);
    const years = vehicle.elsYears();

    return years;
  }

  navigationCategories() {
    const { domain } = this.params;
    const categories = this.srvcs.category.setDomain(domain);
    // SRP-786-changes to add fastify code
    const topCategories = categories.getElsCategory();

    return topCategories;
  }

  // pageType() {
  //   return Promise.resolve(this.params.pageType);
  // }

  // canonicalUri() {
  //   const { canonicalUri, uri } = this.params;

  //   return Promise.resolve(canonicalUri || uri || null);
  // }
}
