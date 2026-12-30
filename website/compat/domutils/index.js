// The security fixes for domutils are only in version 4, which dropped seven
// functions that cheerio, css-select 4 and 5, and htmlparser2 still use. This
// is version 4 with those functions added back. Remove it when those packages
// support domutils 4: see DEPENDENCIES.md.
export * from "domutils-patched";
export { hasChildren, isCDATA, isComment, isDocument, isTag, isText } from "domhandler";

export function findOneChild(test, nodes) {
  return nodes.find(test);
}
