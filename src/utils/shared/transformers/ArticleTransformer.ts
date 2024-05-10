import {
    template, set, slice, get, pick, map, split, size, clone, each, replace, indexOf, trim,
} from 'lodash';
import { templates as imageTemplates } from '../../shared/configs/services/articles';
import { desktopTemplates as desktopImageTemplates } from '../../shared/configs/services/heroshot';
import { mobileTemplates as mobileImageTemplates } from '../../shared/configs/services/heroshot-mobile';
import { cloudTemplates as cloudImageTemplates } from '../../shared/configs/services/cloud';

interface Result {
    title: string,
    description: string,
    alt: string,
    desktop: string,
    mobile: string,
    defaultDesktop: string,
    defaultMobile: string,
}

export default class ArticleTranformer {
    pageTypes: string[];

    constructor() {
        this.pageTypes = ['make', 'brand', 'part'];
    }

    keys(pageType = '') {
        const keys = {
            make: 'make.make_name',
            model: 'model.model_name',
            brand: 'brand.brand_name',
            part: 'part.part_name',
            year: 'year.year',
        };

        return get(keys, pageType, false);
    }

    /**
     * Article Transformer
     * @param {Array} articles
     * @param {Array} attributes
     * @param {Array} data
     * @param {String} pageType
     * @param {Boolean} currPage
     * @returns {Array}
     */
    transform(articles = {}, attributes = {}, data = [], pageType = '', currPage = 0) {
        if (indexOf(this.pageTypes, pageType) < 0) {
            return articles;
        }


        const paginationLimit = 1;
        const key = this.keys(pageType);
        const attr = get(attributes, key);

        let items = [];
        let selectedItems = [];
        let images = [];
        let pageTypeValue = '';
        let altText;
        let makeAltText;

        switch (pageType) {
            case 'make':
                selectedItems = slice(data, 0, 3);
                images = this._getImageFromShoByModels(selectedItems);
                altText = `${attr} Aftermarket Parts`;
                makeAltText = `About Aftermarket ${attr} Parts`;
                break;
            case 'part':
                items = get(data, 'items', []);
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                images = this._getImageFromRollup(selectedItems, pageType, pageTypeValue);
                altText = `${attr} Shopping Info`;
                break;
            default:
                items = get(data, 'items', []);
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                images = this._getImageFromRollup(selectedItems, pageType, pageTypeValue);
                altText = `About ${attr} Products`;
                break;
        }

        if (size(selectedItems) === 0) {
            return articles;
        }

        const scope = {};
        const altextFormatted = pageType === 'make' ? makeAltText : altText;

        set(scope, pageType, encodeURIComponent(encodeURIComponent(attr)));
        set(scope, 'image', images);
        const imageTemplate = template(get(imageTemplates, pageType));
        const image = (paginationLimit < currPage) ? false : imageTemplate(scope);

        set(articles, 'image', image);
        set(articles, 'altText', altText);
        const articleTransformed = this.transformCollection(get(articles, 'data'), pageType, altextFormatted);
        set(articles, 'data', articleTransformed);

        return articles;
    }

    /**
     * Get Image on Rollup (PageType:Part)
     * @param {Array} selectedItems
     * @param {String} pageType
     * @param {String} attr
     * @returns {Array}
     */
    _getImageFromRollup(selectedItems = [], pageType = '', attr = '') {
        const images = map(selectedItems, (item) => {
            const image = pick(item, 'productImageUrl');
            const arrImage = split(get(image, 'productImageUrl'), '/');
            const arrSize = size(arrImage) - 1;
            const fileName = get(arrImage, `[${arrSize}]`, false);

            return fileName;
        });

        if (pageType === 'brand') {
            const formattedAttr = this._seoEncode(attr);
            images.unshift(formattedAttr);
        }

        return images;
    }

    /**
     * Get Image on Rollup (PageType:Make)
     * @param {Array} selectedItems
     * @returns {Array}
     */
    _getImageFromShoByModels(selectedItems: object[] | object = []) {
        const images = map(selectedItems, (item) => {
            const make = get(item, 'make');
            const model = get(item, 'model');
            const fileName = `${this._seoEncode(make)}--${this._seoEncode(model)}`;

            return `${fileName}`;
        });

        return images;
    }

    /**
     * Get Image on Rollup (PageType:Make)
     * @param {Array} articles
     * @param {String} pageType
     * @returns {Array}
     */
    transformCollection(articles = [], pageType = '', altText = '') {
        const final = [];
        each(articles, (article, index) => {
            const title = get(article, 'title', '');
            const text = get(article, 'text', '');
            const position = get(article, 'position', '');
            const articleRule = title !== '' && index === 1;
            let image = false;

            if (pageType === 'part') {
                const partPageRule = title.indexOf("Buyer's Guide") > -1 || title.indexOf('Buyer’s Guide') > -1;
                image = articleRule && partPageRule;
            } else if (pageType === 'make') {
                const trimedTitle = trim(title);
                const trimedAltText = trim(altText);
                const makePageRule = trimedTitle === trimedAltText
                    || trimedTitle.indexOf(trimedAltText) > -1;
                // Lest show all images with these pattern https://usautoparts.atlassian.net/browse/SEO-4566
                // About Aftermarket <MAKE> Parts
                // About Aftermarket Mercedes Benz Parts and Accessories ✓
                // About Aftermarket Mercedes Benz Parts ✓
                // Aftermarket Mercedes Benz Parts ✗
                image = articleRule && makePageRule;
            } else {
                image = articleRule;
            }

            final.push({
                title,
                text,
                image,
                position,
            });
        });


        return final;
    }

    _getCloudinaryImage(pageType, MakeModels = []) {
        let makeModels = [];
        let desktop = '';

        const scope = {};
        const desktopTemplate = template(get(cloudImageTemplates, pageType));

        makeModels = this._getImageFromShoByModels([MakeModels]);
        set(scope, pageType, pageType);
        set(scope, 'makeModels', makeModels);
        desktop = desktopTemplate(scope);

        return desktop;
    }

    /**
     * Get Image on Rollup (PageType:Part)
     * @param {Array} selectedItems
     * @param {String} pageType
     * @param {String} attr
     * @returns {Array}
     */
    _getHeroshotBanner(attributes = {}, pageType = '', currPage = 0, data = [], topMakeModels = []) {
        let result: Result | object[] = [];
        const paginationLimit = 1;
        const key = this.keys(pageType);
        const attr = get(attributes, key);
        let mobile = '';
        let desktop = '';
        let title = '';
        let alt = '';
        const description = 'Find the right parts faster';

        let items = [];
        let selectedItems = [];
        let images = [];
        let pageTypeValue = '';
        let makeModels: object[] = [];

        const scope = {};
        const desktopTemplate = template(get(desktopImageTemplates, pageType));
        const mobileTemplate = template(get(mobileImageTemplates, pageType));
        const cloudinaryFallback = 'https://cld.partsimg.com/image';
        const pathDesktop = '/upload/c_pad,w_1440,h_220,b_white,e_colorize:50,co_rgb:282832,f_auto,q_auto,dpr_auto/l_v1:carparts:banners:hs-background_new,c_fill,w_1440,h_220,e_colorize:50,co_rgb:282832,g_west,x_0,f_auto,q_auto,dpr_auto/l_v1:carparts:images:sg2,h_220/carparts/banners/seo/1';
        const pathMobile = '/upload/c_pad,w_767,h_220,b_white,e_colorize:50,co_rgb:282832,f_auto,q_auto,dpr_auto/l_v1:carparts:banners:hs-background_new,c_fill,w_767,h_220,e_colorize:50,co_rgb:282832,g_west,x_0,f_auto,q_auto,dpr_auto/l_carparts:images:sg2,h_220/carparts/banners/seo/1';
        let defaultDesktop = (process.env.CP_BASE_IMAGE_URL || cloudinaryFallback) + pathDesktop;
        let defaultMobile = (process.env.CP_BASE_IMAGE_URL || cloudinaryFallback) + pathMobile;

        switch (pageType) {
            case 'part':
                title = get(attributes, 'part').part_name;
                alt = get(attributes, 'part').part_name;
                items = get(data, 'items', []);
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                images = this._getImageFromRollup(selectedItems, pageType, pageTypeValue);
                set(scope, pageType, encodeURIComponent(encodeURIComponent(`${get(attributes, 'part').part}`)));
                set(scope, 'image', images);
                desktop = (paginationLimit < currPage) ? false : desktopTemplate(scope);
                mobile = (paginationLimit < currPage) ? false : mobileTemplate(scope);
                break;

            case 'make_part':
                title = `${get(attributes, 'make').make_name} ${get(attributes, 'part').part_name}`;
                alt = `${get(attributes, 'make').make_name} ${get(attributes, 'part').part_name}`;
                items = get(data, 'items', []);
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                images = this._getImageFromRollup(selectedItems, pageType, pageTypeValue);
                makeModels = this._getImageFromShoByModels(topMakeModels);
                set(scope, pageType, encodeURIComponent(encodeURIComponent(`${get(attributes, 'make').make}_${get(attributes, 'part').part}`)));
                set(scope, 'image', images);
                set(scope, 'makeModels', makeModels);
                desktop = (paginationLimit < currPage) ? false : desktopTemplate(scope);
                mobile = (paginationLimit < currPage) ? false : mobileTemplate(scope);
                break;

            case 'make':
                title = get(attributes, 'make').make_name;
                alt = get(attributes, 'make').make_name;
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                makeModels = this._getImageFromShoByModels(topMakeModels);
                set(scope, pageType, encodeURIComponent(encodeURIComponent(`${get(attributes, 'make').make}`)));
                set(scope, 'makeModels', makeModels);
                desktop = (paginationLimit < currPage) ? false : desktopTemplate(scope);
                mobile = (paginationLimit < currPage) ? false : mobileTemplate(scope);
                defaultDesktop = `/cld/image${pathDesktop}`;
                defaultMobile = `/cld/image${pathMobile}`;
                break;

            case 'brand':
                title = get(attributes, 'brand').brand_name;
                alt = get(attributes, 'brand').brand_name;
                items = get(data, 'items', []);
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                images = this._getImageFromRollup(selectedItems, pageType, pageTypeValue);
                set(scope, pageType, encodeURIComponent(encodeURIComponent(`${get(attributes, 'brand').brand}`)));
                set(scope, 'image', images);
                desktop = (paginationLimit < currPage) ? false : desktopTemplate(scope);
                mobile = (paginationLimit < currPage) ? false : mobileTemplate(scope);
                break;

            case 'brand_part':
                title = `${get(attributes, 'brand').brand_name} ${get(attributes, 'part').part_name}`;
                alt = `${get(attributes, 'brand').brand_name} ${get(attributes, 'part').part_name}`;
                items = get(data, 'items', []);
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                images = this._getImageFromRollup(selectedItems, pageType, pageTypeValue);
                set(scope, pageType, encodeURIComponent(encodeURIComponent(`${get(attributes, 'brand').brand}`)));
                set(scope, 'image', images);
                desktop = (paginationLimit < currPage) ? false : desktopTemplate(scope);
                mobile = (paginationLimit < currPage) ? false : mobileTemplate(scope);
                break;

            case 'make_model_part':
                title = `${get(attributes, 'make').make_name} ${get(attributes, 'model').model_name} ${get(attributes, 'part').part_name}`;
                alt = `${get(attributes, 'make').make_name} ${get(attributes, 'model').model_name} ${get(attributes, 'part').part_name}`;
                items = get(data, 'items', []);
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                images = this._getImageFromRollup(selectedItems, pageType, pageTypeValue);
                makeModels = this._getImageFromShoByModels({
                    make: get(attributes, 'make').make_name,
                    model: get(attributes, 'model').model_name,
                });
                set(scope, pageType, encodeURIComponent(encodeURIComponent(`${get(attributes, 'make').make}_${get(attributes, 'model').model}_${get(attributes, 'part').part}`)));
                set(scope, 'image', images);
                set(scope, 'makeModels', makeModels);
                desktop = (paginationLimit < currPage) ? false : desktopTemplate(scope);
                mobile = (paginationLimit < currPage) ? false : mobileTemplate(scope);
                break;

            case 'year_make_model_part':
                title = `${get(attributes, 'year').year} ${get(attributes, 'make').make_name} ${get(attributes, 'model').model_name} ${get(attributes, 'part').part_name}`;
                alt = `${get(attributes, 'year').year} ${get(attributes, 'make').make_name} ${get(attributes, 'model').model_name} ${get(attributes, 'part').part_name}`;
                items = get(data, 'items', []);
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                makeModels = this._getImageFromShoByModels(topMakeModels);
                images = this._getImageFromRollup(selectedItems, pageType, pageTypeValue);
                set(scope, pageType, `${get(attributes, 'year').year}_${get(attributes, 'make').make}_${get(attributes, 'model').model}`);
                set(scope, 'image', images);
                set(scope, 'makeModels', makeModels);
                desktop = (paginationLimit < currPage) ? false : desktopTemplate(scope);
                mobile = (paginationLimit < currPage) ? false : mobileTemplate(scope);
                break;

            case 'make_model':
                title = `${get(attributes, 'make').make_name} ${get(attributes, 'model').model_name}`;
                alt = `${get(attributes, 'make').make_name} ${get(attributes, 'model').model_name}`;
                selectedItems = slice(items, 0, 3);
                pageTypeValue = clone(attr);
                makeModels = this._getImageFromShoByModels(
                    [{
                        make: get(attributes, 'make').make_name,
                        model: get(attributes, 'model').model_name,
                    }],
                );
                set(scope, pageType, encodeURIComponent(encodeURIComponent(`${get(attributes, 'make').make}_${get(attributes, 'model').model}`)));
                set(scope, 'makeModels', makeModels);
                desktop = (paginationLimit < currPage) ? false : desktopTemplate(scope);
                mobile = (paginationLimit < currPage) ? false : mobileTemplate(scope);
                defaultDesktop = `/cld/image${pathDesktop}`;
                defaultMobile = `/cld/image${pathMobile}`;
                break;

            default:
                desktop = defaultDesktop;
                mobile = defaultMobile;
                title = `${get(attributes, 'brand').brand_name} ${get(attributes, 'part').part_name}`;
                alt = `${get(attributes, 'brand').brand_name} ${get(attributes, 'part').part_name}`;
                break;
        }


        result = {
            title,
            description,
            alt,
            desktop,
            mobile,
            defaultDesktop,
            defaultMobile,
        };

        return result;
    }


    _seoEncode(content = '') {
        let str = content.toString().trim().toLowerCase();

        str = replace(str, /l-r/g, 'l-and-r');
        str = replace(str, /t-h/g, 't-and-h');
        str = replace(str, /b-g/g, 'b-and-g');
        str = replace(str, /b-m/g, 'b-and-m');
        str = replace(str, /k-n/g, 'k-and-n');
        str = replace(str, /j-l/g, 'j-and-l');
        str = replace(str, /-fs-/g, '-');
        str = replace(str, /-dot-/g, '');
        str = replace(str, /-qt-/g, '');
        str = replace(str, /-comma-/g, '');
        str = replace(str, /-openp-/g, '');
        str = replace(str, /-closep-/g, '');
        str = replace(str, /\.html/g, '');
        str = replace(str, /\/details/g, '');
        str = replace(str, / & /g, '-and-');
        str = replace(str, /&/g, '-and-');
        str = replace(str, /_/g, '-');
        str = replace(str, / /g, '_');
        str = replace(str, /\./g, '');
        str = replace(str, /\\'/g, '');
        str = replace(str, /,/g, '');
        str = replace(str, /\(/g, '');
        str = replace(str, /\)/g, '');
        str = replace(str, /---/g, '-');
        str = replace(str, /--/g, '-');
        str = replace(str, /\\"/g, '');
        str = replace(str, /\//g, '-');
        str = replace(str, /a---b/g, 'a-and-b');
        str = replace(str, /apuro/g, 'apa-uro');
        str = replace(str, /candm/g, 'c-and-m');
        str = replace(str, /pop---lock/g, 'pop-and-lock');
        str = replace(str, /vaip---vision/g, 'vaip-vision');

        return str;
    }
}
