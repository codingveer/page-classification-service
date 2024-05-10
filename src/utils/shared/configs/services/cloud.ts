const cloudinaryFallback = 'https://cld.partsimg.com/image';
export const cloudTemplates = {
    make_part: `${process.env.CP_BASE_IMAGE_URL || cloudinaryFallback}/upload/c_pad,w_400,h_220,b_white,e_colorize:0,co_rgb:282832,f_auto,q_auto:eco,dpr_auto/l_v1:cars:<%= makeModels[0] %>,c_fill,w_400,h_220,e_colorize:0,co_rgb:282832,g_east,x_0,f_auto,q_auto:eco,dpr_auto/carparts/banners/seo/1`,
    make: `${process.env.CP_BASE_IMAGE_URL || cloudinaryFallback}/upload/c_pad,w_400,h_220,b_white,e_colorize:0,co_rgb:282832,f_auto,q_auto:eco,dpr_auto/l_v1:cars:<%= makeModels[0] %>,c_fill,w_400,h_220,e_colorize:0,co_rgb:282832,g_east,x_0,f_auto,q_auto:eco,dpr_auto/carparts/banners/seo/1`,
};
