// The character for a numeric code written in untrusted text (&#106;, \u006a).
// A code that is no character (0, a surrogate, or beyond U+10FFFF) reads as
// U+FFFD, as it does in a browser; String.fromCodePoint would throw.
export function characterFor(code) {
  const valid = Number.isInteger(code) && code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff);
  return valid ? String.fromCodePoint(code) : "\ufffd";
}
