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
  