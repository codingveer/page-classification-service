const exludedSKUFromDOTFilter = ["YUKYPDOT8", "YUKYPDOTV6", "YUKYPDOTLCREV"]

const encodeSpecialCharacters = (url: string) => {
    return url.replace(/\./g, 'dot').toLowerCase()  
}

const decodeSpecialCharacters = (sku: string) => {
    if(exludedSKUFromDOTFilter.includes(sku.toUpperCase())){ 
        return sku
    }

    return sku.replace(/DOT/g, '.').replace(/dot/g, '.')
}

export { 
    encodeSpecialCharacters,
    decodeSpecialCharacters
};