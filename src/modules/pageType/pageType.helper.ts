const encodeSpecialCharacters = (url: string) => {
    return url.replace(/\./g, 'dot')
}

export { encodeSpecialCharacters };