function splitWordByCapitalLetters(str: string) {
    if(str === 'ReplacesOENumber') {
        return 'Replaces OE Number'
    }
    const regex = /(?<=[a-zA-Z])(?=\d)|(?<=\d)(?=[a-zA-Z])|(?<=[a-z])(?=[A-Z])/g;
    const result = str.replace(regex, ' ');
    
    return result;
}

export default splitWordByCapitalLetters