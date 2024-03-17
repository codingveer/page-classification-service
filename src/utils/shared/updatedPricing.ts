export function getUpdatedPricing(pricing, newPrice = {}) {
    if (Object.keys(pricing).length === 0) {
        return {};
    }
  
    const defaultPrices = {
        regularPrice: pricing['regular_price'] ?? pricing['regularPrice'] ?? 0,
        saveAmount: pricing['save_amount'] ?? pricing['saveAmount'] ?? 0,
        savePercent: pricing['save_percent'] ?? pricing['savePercent'] ?? 0,
        listPrice: pricing['list_price'] ?? pricing['listPrice'] ?? 0,
        shipping: pricing['shipping'] ?? 0,
        handling: pricing['handling'] ?? 0,
        specialPrice: pricing['special_price'] ?? pricing['specialPrice'] ?? 0,
        corePrice: pricing['core_price'] ?? pricing['corePrice'] ?? 0,
        shippingFactor: pricing['shipping_factor'] ?? pricing['shippingFactor'] ?? 0,
    };
  
    const updatedPrices = {
        regularPrice: newPrice['regular_price'] ?? null,
        saveAmount: newPrice['save_amount'] ?? null,
        savePercent: newPrice['save_percent'] ?? null,
        listPrice: newPrice['list_price'] ?? null,
    };
  
    const finalPrice = { ...defaultPrices };
  
    for (const key in defaultPrices) {
        const defaultValue = parseFloat(defaultPrices[key]);
        const newValue = parseFloat(updatedPrices[key]) || null;
        let finalValue = defaultValue;
        if (newValue && newValue > 0) {
            finalValue = newValue;
        }
  
        finalPrice[key] = parseFloat(finalValue.toFixed(2));
    }
  
    return finalPrice;
}
  