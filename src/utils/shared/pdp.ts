export default [
    'sku',
    'univ_sku',
    'ymm_bp_sku',
    'mm_bp_sku',
    'mm_yb_sku',
    'ymm_sku',
    'ymms_sku',
    'ymmse_sku',
    'ymms_pla_sku',
    'sku_pla',
    'univ_sku_pla',
    'ymm_bp_sku_pla',
    'mm_bp_sku_pla',
    'mm_yb_sku_pla',
    'ymm_sku_pla',
    'ymms_sku_pla',
    'ymmse_sku_pla',
    'ymms_pla_sku_pla',
];
export const poEnabledParts = [
    'Window Regulator',
    'Radiator',
    'Brake Caliper',
    'Brake Pad Set',
    'Tail Light',
];

export const cloudinaryConfig = {
    api: process.env.CLOUDINARY_API || 'https://res.cloudinary.com/us-auto-parts-network-inc',
    url: {
        list: '/image/list/sku',
        image: '/image/upload/b_rgb:FFFFFF,c_pad,dpr_2.0,f_auto,h_600,q_auto,w_600/c_pad,h_600,w_600/v1/',
        thumbnail: '/image/upload/b_rgb:FFFFFF,c_pad,dpr_2.0,f_auto,h_50,q_auto,w_50/c_pad,h_50,w_50/v1/',
    },
};
