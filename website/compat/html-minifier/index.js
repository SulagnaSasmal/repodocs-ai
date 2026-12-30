// Every version of html-minifier-terser has open security advisories, and
// Docusaurus loads it to make pages slightly smaller. This stands in for it and
// returns the HTML unchanged. Remove it when a patched version is released: see
// DEPENDENCIES.md.
exports.minify = async (html) => html;
