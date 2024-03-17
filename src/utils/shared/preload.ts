
const isCrossOrigin = href => /^http([s]?):\/\//g.test(href);
const replaceImageFilter = (href, filter) => href && href.replace(/\/image\/upload\/(.*)\/v1\/images/g, filter);

/**
 * Preload Images for Heroshots
 *
 * @links
 * - http://localhost:3000/v1/home?debug=1&domain=carparts.com&apikey=atpvGyxKcznNy
 * @param {Object} data Composite result
 * @returns {Array} Array of preload list
 */
const preloadHeroshots = (data) => {
    // debugger
    const banners = [];
    const widgets = data?.widgets;
    // debugger
    const merchandiseBanners = widgets.filter(x => x.widget === 'MerchandiseBanner' && x.aboveFold);
    // debugger
    merchandiseBanners.forEach((banner) => {
        const bannerImgs = banner?.apiDetails.sources ?? [];
        const defaultImage = banner?.apiDetails?.defaultImg;

        bannerImgs.forEach(
            (imgObj) => {
                // @see This is a replicated function from FE (MerchandiseBanner) for
                //  generating DPR values
                const minW = imgObj.minWidth ? `(min-width: ${imgObj.minWidth})` : '';
                const maxW = imgObj.maxWidth ? `(max-width: ${imgObj.maxWidth})` : '';
                const media = `${minW}${maxW}(min-resolution: dprdppx), ${minW}${
                    maxW}(-webkit-min-device-pixel-ratio: dpr)`;

                [1, 2, 3].forEach((dpr: any) => {
                    const preloadData: any = {
                        href: imgObj.image.replace('dpr_auto', `dpr_${dpr}`),
                        as: 'image',
                        media: media.replace(/dpr/g, dpr),
                    };

                    if (isCrossOrigin(imgObj.image)) {
                        preloadData.crossOrigin = 'anonymous';
                    }
                    banners.push(preloadData);
                });
            },
        );


        if (defaultImage && banners.length === 0) {
            // Make sure to check if there's no existing media sources available to
            // avoid too much preload
            const preloadData: any = {
                href: defaultImage,
                as: 'image',
            };

            if (isCrossOrigin(defaultImage)) {
                preloadData.crossOrigin = 'anonymous';
            }
            banners.push(preloadData);
        }
    });

    return banners;
};

const preloadCarousel = (data) => {
    // debugger
    const banners = [];
    const widgets = data?.widgets || [];
    const merchandiseBanners = widgets.filter(x => x.widget === 'Home/RightParts' && x.aboveFold);
    // debugger
    merchandiseBanners.forEach((banner) => {
        const bannerImgs = banner?.apiDetails?.images ?? [];
        const defaultImage = banner?.apiDetails.default;

        bannerImgs.forEach(
            (imgObj) => {
                const minW = imgObj.minWidth ? `(min-width: ${imgObj.minWidth}px)` : '';
                const maxW = imgObj.maxWidth ? `(max-width: ${imgObj.maxWidth}px)` : '';
                const media = `${minW}${(minW && maxW && ' and ') || ''}${maxW}`;

                if (imgObj.url && /^data:/g.test(imgObj.url)) return;

                const preloadData: any = {
                    href: imgObj.url,
                    as: 'image',
                    media,
                };

                if (isCrossOrigin(imgObj.url)) {
                    preloadData.crossOrigin = 'anonymous';
                }
                banners.push(preloadData);
            },
        );


        if (defaultImage && banners.length === 0) {
            // Make sure to check if there's no existing media sources available to
            // avoid too much preload
            const preloadData: any = {
                href: defaultImage,
                as: 'image',
            };

            if (isCrossOrigin(defaultImage)) {
                preloadData.crossOrigin = 'anonymous';
            }
            banners.push(preloadData);
        }
    });

    return banners;
};

/**
 * Preload Static Contents
 *
 * @links
 * - http://localhost:3000/v1/static?domain=carparts.com&uri=/company/about&blog=0&bot=0&isHfr=1&apikey=atpvGyxKcznNy
 * @param {Object} data Composite result
 * @returns {Array} Array of preload list
 */
const preloadStatic = (data) => {
    // debugger
    const banners = [];
    const { contents, widgets = [], pageType } = data;
    const PRELOAD_ST_PAGES = ['st_about'];
    const hasStaticContentWidget = (widgets.filter(x => x.widget === 'staticPages/MainSection' && x.aboveFold)).length > 0;
    const isStPageEnabled = PRELOAD_ST_PAGES.includes(pageType);
    // debugger
    if (!hasStaticContentWidget || !isStPageEnabled) return banners;

    const imageSources = Array.from(
        contents?.text.match(/<source[^<]+\/>/g)
    );

    imageSources.forEach((src: any) => {
        const media = /media=['"]([^'"]+)/g.exec(src);
        const srcset = /srcset=['"]([^'"]+)/g.exec(src);

        if ((media && media[1]) && (srcset && srcset[1])) {
            const preloadData: any = {
                href: srcset[1],
                as: 'image',
                media: media[1],
            };
            if (isCrossOrigin(srcset[1])) {
                preloadData.crossOrigin = 'anonymous';
            }
            banners.push(preloadData);
        }
    });

    return banners;
};

/**
 * Preload primary image for productDetails
 *
 * @links
 * - http://localhost:3000/v1/pages?domain=carparts.com&uri=/mirror/kool-vue/fd291er&blog=0&bot=0&section=above&getTools=0&getKits=0&isHfr=1&apikey=anzhbnJvaXVz&debug=true
 * @param {Object} data Composite result
 * @returns {Array} Array of preload list
 */
const preloadProductImages = (data) => {
    // debugger
    const preloadList = [];
    const { productDetails, widgets } = data || {};
    const { images } = productDetails || {};
    const primaryImage = images?.length ? images[0] :  {};
    const hasPDPWrapper = (widgets.filter(x => x.widget === 'Product/WrapperPdp' && x.aboveFold)).length > 0;
    // debugger
    const mediaQueries = [ 
        {
            size: 600,
            media: '(max-width: 992px)',
        },
        {
            size: 600,
            media: '(min-width: 993px)',
        },
    ];

    if ((!primaryImage || !primaryImage.img) || !hasPDPWrapper) return preloadList;

    mediaQueries.forEach(({ size, media }) => {
        const preloadData = {
            href: replaceImageFilter(primaryImage.img, `/image/upload/d_noimage.jpg/b_rgb:FFFFFF,c_pad,dpr_auto,f_auto,h_${size},q_auto,w_${size}/v1/images`),
            as: 'image',
            media,
        };

        preloadList.push(preloadData);
    });

    return preloadList;
};

/**
 * Aggregate Preload List
 * @param {Object} data Composite result
 * @returns {Array} Array of preload list
 */
const preload = (data) => {
    const preloadList = [];
    const aggregateFunctions = [
        preloadHeroshots,
        preloadCarousel,
        preloadStatic,
        preloadProductImages,
    ];

    aggregateFunctions.forEach(
        preloadFn => (preloadFn(data) || []).map(res => preloadList.push(res)),
    );

    return preloadList;
};

/**
 * Aggregate Preload Images
 *
 * @param {Object} request Express Request Object
 * @param {Object} response Express Response Object
 * @param {function} next express Next function
 */
const preloadMiddleware = (request, response, done) => {
    const withDataWrapper = withData => (data: any = {}) => {
        if ('widgets' in data) {
            data.preload = preload(data);
        }

        return withData(data);
    };

    const functionWrap = { withData: withDataWrapper(response.withData.bind(response)) };

    Object.assign(response, functionWrap);

    done()
};

export default preloadMiddleware;
