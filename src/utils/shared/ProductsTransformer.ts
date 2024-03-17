
export default class ProductsTransformer {
    /**
   * Transform product result.
   *
   * @param {Object} data
   * @param {String} sortOrder
   * @param {Object} prices
   * @returns {Object}
   */
    transformElsProductResults(data, sortOrder, prices = {}) {
        if (typeof data !== 'object' || data === null) {
            return {};
        }

        if (data.redirect) {
            return data;
        }

        return {
            items: this._transformElsProducts(data.items, sortOrder, prices),
            refinements: data.refinements,
            resultCount: data.resultCount,
            pagination: data.pagination,
            sortBy: data.sortBy,
            selectedPart: data.selectedPart,
            selectedBrand: data.selectedBrand,
            selectedKeyword: data.selectedKeyword,
            selectedVehicle: data.selectedVehicle,
            vehicleKeyword: data.vehicleKeyword,
            searchKeyword: data.searchKeyword,
            allDirectFit: data.allDirectFit,
            allUniversal: this._transformElsAllUniversal(data.items),
            isVehicleFit: data.isVehicleFit,
            fallback: data.fallback,
            productIds: data.productIds,
            lowestPrice: this.getLowestPrice(data.items),
        };
    }

    getLowestPrice(products = [], key = 'pricing.regular_price') {
        const lowestPrice = Math.min(...products.map(product => parseFloat(product.pricing?.regular_price || Infinity)));

        return !isNaN(lowestPrice) && isFinite(lowestPrice) ? lowestPrice : 0;
    
    }

    /**
   * Transform product items for elastic search.
   *
   * @param {Array} products
   * @param {String} orderBy
   * @param {Object} prices
   *
   * @returns {Array}
   */
    _transformElsProducts(products, orderBy, prices) {
        if (products === null || Object.keys(products).length === 0) {
            return products;
        }
    
        const results = [];
    
        products.forEach((value) => {
            const updatedPrices = this._transformPricing(value.pricing, prices[value.id]);
            results.push({
                ...value,
                pricing: updatedPrices,
            });
        });
    
        const sortedResult = this.sortProducts(results, orderBy);
    
        return sortedResult;
    
    }


    /**
   * Return a sort products based from pricing.regularPrice
   *
   * @param {Array{Object}} products
   * @param {String} orderBy
   *
   * @returns {Array{Object}}
   */
    sortProducts(products, orderBy) {
        if (Object.keys(orderBy).length === 0) {
            return products;
        }
    

        const result = products;

        result.sort((a, b) => {
            const priceA = parseFloat(a.pricing.regularPrice);
            const priceB = parseFloat(b.pricing.regularPrice);

            if (orderBy === 'DESC') {
                return priceB - priceA;
            }
            if (orderBy === 'ASC') {
                return priceA - priceB;
            }

            return 0;
        });

        return result;
    }

    /**
   * Transform sku title
   *
   * @param {Object} product
   * @param {bool} showPlMfr
   *
   * @returns {string}
   */
    _transformSkuTitle(product: any = {}, showPlMfr = false) {
        const skuTitle = product.sku_title || '';
        const isplbrand = product.isplbrand || '';
        const mfrNumber = product.mfr_number || '';
        const partName = product.part_name || '';
  
        let brandedTitle = `${mfrNumber} ${skuTitle}`;
        let privateTitle = `${skuTitle}`;
  
        if (showPlMfr) {
            privateTitle = `${skuTitle} ${mfrNumber}`;
        }
  
        if (skuTitle === undefined || skuTitle === '') {
            brandedTitle = `${mfrNumber} ${partName}`;
            privateTitle = `${partName}`;
  
            if (showPlMfr) {
                privateTitle = `${partName} ${mfrNumber}`;
            }
        }
  
        return isplbrand ? privateTitle : brandedTitle;
    }
  

    /**
   * Transform product details
   *
   * @param {Object} details
   * @param {Boolean} isPla
   * @param {Object} prices
   *
   * @returns {Object}
   */
    transformElsProductDetails(details, isPla, prices = {}, repairToolsData) {
        if (details === null) {
            return {};
        }
  
        let productDetails = details;
        let productOptionsEnabled = false;
  
        const updatedPrices = this._transformPricing(details.pricing, prices[details.id]);
  
        const strpartnames = String(process.env.PRODUCTS_OPTIONS_PARTS_NAME);
        const partnames = strpartnames.replace(/_/g, ' ');
        const parts = partnames.split(',');
  
        productOptionsEnabled = parts.includes(details.part);
  
        productDetails = {
            ...productDetails,
            productOptionsEnabled,
            isPla,
            pricing: updatedPrices,
            repairTools: repairToolsData,
        };
  
        return productDetails;
    }
  

    /**
   * Transform pricing node with updated prices.
   *
   * @param {Object} pricing
   * @param {Object} newPrice
   *
   * @returns {Object}
   */
    _transformPricing(pricing, newPrice: any = {}) {
        if (Object.keys(pricing).length === 0) {
            return {};
        }
  
        const defaultPrices = {
            regularPrice: pricing.regular_price || 0,
            saveAmount: pricing.save_amount || 0,
            savePercent: pricing.save_percent || 0,
            listPrice: pricing.list_price || 0,
            shipping: pricing.shipping || 0,
            handling: pricing.handling || 0,
            specialPrice: pricing.special_price || 0,
            corePrice: pricing.core_price || 0,
            shippingFactor: pricing.shipping_factor || 0,
        };
  
        const updatedPrices = {
            regularPrice: newPrice.regular_price,
            saveAmount: newPrice.save_amount,
            savePercent: newPrice.save_percent,
            listPrice: newPrice.list_price,
        };
  
        const finalPrice = { ...defaultPrices };
  
        Object.entries(defaultPrices).forEach(([key, value]) => {
            const defaultValue = parseFloat(value);
            const newValue = parseFloat(updatedPrices[key]) || null;
            let finalValue = defaultValue;
            if (newValue && newValue > 0) {
                finalValue = newValue;
            }
  
            finalPrice[key] = finalValue.toFixed(2);
        });
  
        return finalPrice;
    }
  

    /**
   * Transform refinement values
   *
   * @param Object $items
   * @access public
   * @return Object
   */
    _transformRefinementValues(refValues) {
        const result = [];
        if (typeof refValues !== 'undefined' && refValues !== '') {
            Object.entries(refValues).forEach(([key, value]: any) => {
                result.push({
                    text: key,
                    link: value.link,
                    numRec: value.num_rec,
                });
            });
        }
  
        return result;
    }
  

    /**
   * Transform Selected Vehicle
   *
   * @param Object $items
   * @access public
   * @return Object
   */
    _transformSelectedVehicle(items) {
        if (typeof items.selected_vehicle !== 'undefined' && items.selected_vehicle !== '') {
            return items.selected_vehicle;
        }

        return {};
    }

    /**
   * Transform Universal Product Flag for Elastic
   *
   * @param Object $items
   * @access public
   * @return Boolen
   */
    _transformElsAllUniversal(items) {
        let allUniv = true;

        items.forEach((product) => {
            if (!product.isUniversal) {
                allUniv = false;
            }
        });

        return allUniv;
    }

    /**
   * Transform product attributes
   *
   * @param {Object} attributes
   * @return Array
   */
    _transformProductAttributes(attributes) {
        if (typeof attributes !== 'object' || attributes === null || Object.keys(attributes).length === 0) {
            return [];
        }
        const transformedAttributes = [];
  
        Object.entries(attributes).forEach(([attrKey, attrValue]) => {
            transformedAttributes.push({
                label: attrKey,
                value: attrValue,
            });
        });
  
        return transformedAttributes;
    }
  

    /**
   *  Fetured Brands
   *
   * @param Object $collection
   * @access public
   * @return Object
   */
    _transformFeaturedBrands(collection = []) {
        let transformed = [];
  
        collection.forEach(item => {
            const products = item.items || [];
            transformed = transformed.concat(products);
        });
  
        return transformed;
    }
  

    /**
   * Transform product result.
   *
   * @param {Object} data
   * @param {String} sortOrder
   * @param {Object} prices
   * @returns {Object}
   */
    transformElsProductRefinements(data, type = 'part') {
        if (typeof data !== 'object' || data === null) {
            return [];
        }
  
        const refinements = type === 'part' ? data.refinements.available[0]?.values : data.refinements.available[1]?.values;
        const result = [];
  
        for (let i = 0; i < refinements.length && i < 6; i++) {
            result.push(refinements[i].text);
        }
  
        return result;
    }
  


    /**
   * Transform product result.
   *
   * @param {Object} data
   * @param {String} sortOrder
   * @param {Object} prices
   * @returns {Object}
   */
    transformElsProductItems(data) {
        if (typeof data !== 'object' || data === null) {
            return [];
        }
        const refinements = data;
        const result = [];
        let ctr = 1;
        let products: any
        for (products of Object.values(refinements)) {
            if (ctr <= 6 && products !== undefined) {
                result.push({
                    url: products.items?.[0]?.productUri ?? '',
                    imageUrl: products.items?.[0]?.productImageUrl ?? '',
                    brand: products.items?.[0]?.brand ?? '',
                    title: products.items?.[0]?.skuTitle ?? '',
                    part: products.items?.[0]?.part ?? '',
                    price: products.items?.[0]?.pricing?.regularPrice ?? '',
                    productId: products.items?.[0]?.id ?? '',
                    sku: products.items?.[0]?.sku ?? '',
                    id: products.items?.[0]?.id ?? '',
                    ratings: products.items?.[0]?.averageRating ?? '',
                    numberOfReviews: products.items?.[0]?.reviewCount ?? '',
                });
            }
            ctr += 1;
        }
  
        return result;
    }
  
}
