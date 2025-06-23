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
    src = src.replace(/_-and-_/g, '-and-');
    src = src.replace(/_/g, '-');
    src = src.replace(/-dot-/g, '.');
    src = src.replace(".html", "")
  
    return src;
}
  