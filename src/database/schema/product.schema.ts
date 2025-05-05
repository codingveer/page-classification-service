const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    id: String,
    p_id: String,
    skuTitle: String,
    sku: String,
    part: String,
    brand: String,
    publishChannelId: String,
    mfrNumber: String,
    description: String,
    isUniversal: Boolean,
    tools: [String],
    pricing: {
        shipping: String,
        handling: String,
        core_price: String,
        list_price: String,
        save_amount: Number,
        special_price: String,
        regular_price: String,
        shipping_factor: String
    },
    productImageUrl: String,
    productAttributes: String,
    isPlBrand: Boolean,
    topLevelCategory: mongoose.Schema.Types.Mixed,
    category: String,
    subCategory: String,
    kitType: String,
    isKit: Boolean,
    setKitProductIds: mongoose.Schema.Types.Mixed,
    lifetimeReplacement: Number,
    componentSkuQuantity: mongoose.Schema.Types.Mixed,
    extendedProductProtection: Boolean,
    ShippingProductProtection: Boolean,
    extendedProductProtectionCategory: String,
    compatibleVehicles: mongoose.Schema.Types.Mixed,
    price: mongoose.Schema.Types.Mixed,
    listprice: mongoose.Schema.Types.Mixed,
    shipping: mongoose.Schema.Types.Mixed,
    title: mongoose.Schema.Types.Mixed
}, { _id: false });

export default ProductSchema;
