export default function decode(text = '') {
    let src = text.toString().trim();
  
    src = src.replace(/-and-/g, '&');
    src = src.replace(/-comma-/g, ',');
    src = src.replace(/-dot-/g, '.');
    src = src.replace(/-fs-/g, '/');
    src = src.replace(/-qt-/g, '"');
    src = src.replace(/-openp-/g, '(');
    src = src.replace(/-closep-/g, ')');
    src = src.replace(/-plus-/g, '+');
    src = src.replace(/-semi-/g, ';');
  
    // this should come last as other substitutions might have unnecessary space.
    src = src.replace(/_/g, ' ');
  
    return src;
}

export function decodeForPageType(text = '') {
    let src = text.toString().toLowerCase().trim();
    // Replace & with -and-
    src = src.replace(/&/g, '-and-');
    // Replace -plus- with +
    src = src.replace(/-plus-/g, '+');
    // Replace -fs- with -
    src = src.replace(/-fs-/g, '-');
    // Replace space, comma, slash with -
    src = src.replace(/[ ,/]/g, '-');
    // Collapse multiple dashes
    src = src.replace(/-+/g, '-');
    // Remove leading/trailing dashes
    src = src.replace(/^[-]+|[-]+$/g, '');
    // Replace _-and-_ with -and-
    src = src.replace(/_-and-_/g, '-and-');
    // Replace -dot- with .
    src = src.replace(/-dot-/g, '.');
    // Remove .html
    src = src.replace('.html', '');

    // this should come last as other substitutions might have unnecessary space.
    // Replace underscores with dashes
    src = src.replace(/_/g, '-');
    return src;
}
  