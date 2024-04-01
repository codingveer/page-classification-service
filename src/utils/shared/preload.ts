
const isCrossOrigin = href => /^http([s]?):\/\//g.test(href);
const replaceImageFilter = (href, filter) => href && href.replace(/\/image\/upload\/(.*)\/v1\/images/g, filter);

/**
 * Preload Static Contents
 *
 * @links
 * - http://localhost:3000/v1/static?domain=carparts.com&uri=/company/about&blog=0&bot=0&isHfr=1&apikey=atpvGyxKcznNy
 * @param {Object} data Composite result
 * @returns {Array} Array of preload list
 */
const preloadStatic = (data) => {
    // 
    const banners = [];
    const { contents, widgets = [], pageType } = data;
    const PRELOAD_ST_PAGES = ['st_about'];
    const hasStaticContentWidget = (widgets.filter(x => x.widget === 'staticPages/MainSection' && x.aboveFold)).length > 0;
    const isStPageEnabled = PRELOAD_ST_PAGES.includes(pageType);
    // 
    if (!hasStaticContentWidget || !isStPageEnabled) return banners;

    const imageSources = Array.from(
        contents?.text.match(/<source[^<]+\/>/g)
    );

    imageSources.forEach((src: string) => {
        const media = /media=['"]([^'"]+)/g.exec(src);
        const srcset = /srcset=['"]([^'"]+)/g.exec(src);

        if ((media && media[1]) && (srcset && srcset[1])) {
            const preloadData: {
                href: string;
                as: string;
                media: string;
                crossOrigin?: string
            } = {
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
    // 
    const preloadList = [];
    const { productDetails, widgets } = data || {};
    const { images } = productDetails || {};
    const primaryImage = images?.length ? images[0] :  {};
    const hasPDPWrapper = (widgets.filter(x => x.widget === 'Product/WrapperPdp' && x.aboveFold)).length > 0;
    // 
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
        preloadStatic,
        preloadProductImages,
    ];

    aggregateFunctions.forEach(
        preloadFn => (preloadFn(data) || []).map(res => preloadList.push(res)),
    );

    return preloadList;
};

type PreloadData = {preload: object}

/**
 * Aggregate Preload Images
 *
 * @param {Object} request Express Request Object
 * @param {Object} response Express Response Object
 * @param {function} next express Next function
 */
const preloadMiddleware = (request, response, done) => {
    const withDataWrapper = withData => (data: PreloadData  = {} as PreloadData) => {
        if ('widgets' in data) {
            data.preload = preload(data);
        }

        return withData(data);
    };

    const functionWrap = { withData: withDataWrapper(response.withData.bind(response)) };

    Object.assign(response, functionWrap);

    // Skipping done function for composite search route.
    if(request.url.indexOf('/v1/search') < 0 ) {
        done()
    }
};

export default preloadMiddleware;
