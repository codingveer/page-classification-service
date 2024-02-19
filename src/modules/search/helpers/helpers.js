export function getUpdatedPricing(pricing, newPrice = {}) {
    if (_.isEmpty(pricing)) {
      return {};
    }
  
    const defaultPrices = {
      regularPrice: _.get(pricing, 'regular_price', _.get(pricing, 'regularPrice', 0)),
      saveAmount: _.get(pricing, 'save_amount', _.get(pricing, 'saveAmount', 0)),
      savePercent: _.get(pricing, 'save_percent', _.get(pricing, 'savePercent', 0)),
      listPrice: _.get(pricing, 'list_price', _.get(pricing, 'listPrice', 0)),
      shipping: _.get(pricing, 'shipping', 0),
      handling: _.get(pricing, 'handling', 0),
      specialPrice: _.get(pricing, 'special_price', _.get(pricing, 'specialPrice', 0)),
      corePrice: _.get(pricing, 'core_price', _.get(pricing, 'corePrice', 0)),
      shippingFactor: _.get(pricing, 'shipping_factor', _.get(pricing, 'shippingFactor', 0)),
    };
  
    const updatedPrices = {
      regularPrice: _.get(newPrice, 'regular_price', null),
      saveAmount: _.get(newPrice, 'save_amount', null),
      savePercent: _.get(newPrice, 'save_percent', null),
      listPrice: _.get(newPrice, 'list_price', null),
    };
  
    const finalPrice = {
      ...defaultPrices,
    };
  
    _.each(defaultPrices, (value, key) => {
      const defaultValue = parseFloat(value);
      const newValue = parseFloat(updatedPrices[key]) || null;
      let finalValue = defaultValue;
      if (newValue && !_.isNull(newValue) && newValue > 0) {
        finalValue = newValue;
      }
  
      Object.assign(finalPrice, {
        [key]: parseFloat(finalValue.toFixed(2)),
      });
    });
  
    return finalPrice;
  }