import { Prev, Results, ShippingOptionsResponse } from "./shippingOptions.type";

export interface ShippingOptionsTransformerInterface {
    transformSingleItemShippingOptions(sku: string, brandText: string, results: Results[]);
    transformEstimatedDeliveryDate(response: ShippingOptionsResponse);
} 

export default class ShippingOptionsTransformer implements ShippingOptionsTransformerInterface {
    
    transformSingleItemShippingOptions(sku: string, brandText: string, results: Results[]) {
        if (!results || !results.length) {
            return {
                sku,
                brandText,
                errors: [{ General: 'No data received' }],
                shippingType: '',
            };
        }

        return results.reduce(
            (prev: Prev, curr: Results) => {
                const {
                    serviceLevel, deliveryDate, status, errmsg, shippingType,
                } = curr;

                if (status === 'Success') {
                    let deliveryDateStripTime = deliveryDate;
                    if (deliveryDate && deliveryDate.indexOf(' ') > -1) {
                        [deliveryDateStripTime] = deliveryDate.split(' ');
                    }

                    return {
                        ...prev,
                        shippingType: shippingType ? shippingType : prev.shippingType, 
                        shippingOptions: {
                            ...prev.shippingOptions,
                            [serviceLevel]: deliveryDateStripTime,
                        },
                    };
                }

                return {
                    ...prev,
                    shippingType: shippingType ? shippingType : prev.shippingType, 
                    errors: [...prev.errors, { [serviceLevel]: errmsg }],
                };
            },
            {
                sku,
                brandText,
                stock: results[0] ? results[0].stock : 0,
                errors: [],
                shippingType: '',
            },
        );
    }

    transformEstimatedDeliveryDate(response: ShippingOptionsResponse) {
        const data = response && response.data;

        if (!data) {
            return {
                sku: '',
                brandText: '',
                deliveryDate: '',
                serviceLevel: '',
                status: 'Fail',
                errmsg: 'No data received',
                shippingType: '',
            };
        }

        if (data.length > 1) {
            return this.transformEstimatedDeliveryDatesBatch(response);
        }

        const {
            SKU: sku,
            brand_text: brandText,
            delivery_date: deliveryDate,
            service_level: serviceLevel,
            stock,
            status,
            errmsg,
            shipping_type: shippingType,
        } = data[0];

        let deliveryDateStripTime = deliveryDate;
        if (deliveryDate && deliveryDate.indexOf(' ') > -1) {
            [deliveryDateStripTime] = deliveryDate.split(' ');
        }

        return {
            sku,
            brandText,
            deliveryDate: deliveryDateStripTime,
            serviceLevel,
            stock,
            status,
            errmsg,
            shippingType,
        };
    }

    transformEstimatedDeliveryDatesBatch(response: ShippingOptionsResponse) {
        const data = response && response.data;

        if (!data) {
            return {
                sku: '',
                brandText: '',
                deliveryDate: '',
                serviceLevel: '',
                status: 'Fail',
                errmsg: 'No data received',
                shippingType: '',
            };
        }

        return data.map(
            ({
                SKU: sku,
                brand_text: brandText,
                delivery_date: deliveryDate,
                service_level: serviceLevel,
                stock,
                status,
                errmsg,
                shipping_type: shippingType,
            }) => {
                let deliveryDateStripTime = deliveryDate;
                if (deliveryDate && deliveryDate.indexOf(' ') > -1) {
                    [deliveryDateStripTime] = deliveryDate.split(' ');
                }

                return {
                    sku,
                    brandText,
                    deliveryDate: deliveryDateStripTime,
                    serviceLevel,
                    stock,
                    status,
                    errmsg,
                    shippingType,
                };
            },
        );
    }
}
