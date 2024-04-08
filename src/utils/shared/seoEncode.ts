export function seoEncode(content = '', noLower = false) {
    let str = content.toString().trim().toLowerCase();
    if (noLower) {
        str = content.toString().trim();
    }

    const replacements = [
        [/l-r/g, 'l-and-r'],
        [/t-h/g, 't-and-h'],
        [/b-g/g, 'b-and-g'],
        [/b-m/g, 'b-and-m'],
        [/k-n/g, 'k-and-n'],
        [/j-l/g, 'j-and-l'],
        [/-fs-/g, '-'],
        [/-dot-/g, ''],
        [/-qt-/g, ''],
        [/-comma-/g, ''],
        [/-openp-/g, ''],
        [/-closep-/g, ''],
        [/\.html/g, ''],
        [/\/details/g, ''],
        [/ & /g, '-and-'],
        [/&/g, '-and-'],
        [/_/g, '-'],
        [/ /g, '-'],
        [/\./g, ''],
        [/\\'/g, ''],
        [/,/g, ''],
        [/\(/g, ''],
        [/\)/g, ''],
        [/---/g, '-'],
        [/--/g, '-'],
        [/\\"/g, ''],
        [/\//g, '-'],
        [/a---b/g, 'a-and-b'],
        [/apuro/g, 'apa-uro'],
        [/candm/g, 'c-and-m'],
        [/pop---lock/g, 'pop-and-lock'],
        [/vaip---vision/g, 'vaip-vision'],
    ];

    replacements.forEach(([pattern, replacement]: [pattern: string, replacement: string]) => {
        str = str.replace(pattern, replacement);
    });

    return str;
}
