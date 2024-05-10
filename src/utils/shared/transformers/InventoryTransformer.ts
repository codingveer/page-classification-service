/* eslint-disable camelcase */
export default class ShippingOptionsTransformer {
    transformWithIds({ data: items }) {
        if (!items || !items.length) {
            return [];
        }
  
        return items.map(({
            product_id: productId, stock, status, errmsg, shipping_type: shippingType,
        }) => ({
            productId,
            stock,
            status,
            errmsg,
            shippingType,
        }));
    }
  
    transformWithSkuBrand( items ) {
        if (!items || !items.length) {
            return [];
        }
  
        return items.map(({
            sku, brand_text: brand, stock, status, errmsg, shipping_type: shippingType,
        }) => ({
            sku,
            brand,
            stock,
            status,
            errmsg,
            shippingType,
        }));
    }
}
  