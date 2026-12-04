// Unsafe-HTML check: read the page's HTML with the browser's own tokenizer,
// then compare every start tag and attribute against an allowlist.
//
// Why a tokenizer instead of patterns: the HTML tokenizer (parse5 implements
// the WHATWG algorithm) decides what is a tag, what is an attribute and what
// a value decodes to: entities, tabs inside "java\tscript:", unquoted values,
// "/" between attributes. Regular expressions guess at that and need a new
// rule for every trick.
//
// Why tokens instead of the finished tree: tree construction depends on
// where the theme puts the content, and it drops or moves tags by context.
// A <body onload> in the middle of a page is dropped from a fragment parse,
// yet in a real page its attributes are copied onto the page's own <body>
// and run. Every start tag the tokenizer emits is checked, wherever the tree
// builder would put it.
//
// The allowlist starts from GitHub's sanitizer schema (hast-util-sanitize's
// defaultSchema) and adds the formatting elements docs sites use. A standard
// HTML element that is not on it (script, iframe, object, form, style, meta,
// base, body, and so on) is reported, as is any SVG or MathML. Custom or
// misspelt tag names (<T>, <my-widget>) do nothing on their own and are left
// to the Markdown checks.
import { defaultSchema } from "hast-util-sanitize";
import { htmlTagNames } from "html-tag-names";
import { Tokenizer } from "parse5";

const DOCS_ELEMENTS = [
  "abbr", "caption", "center", "cite", "col", "colgroup", "dfn", "figcaption", "figure",
  "font", "mark", "small", "time", "u", "wbr", "nav", "main", "article", "header", "footer", "aside",
  "video", "audio", "track"
];
export const SAFE_ELEMENTS = new Set([...defaultSchema.tagNames, ...DOCS_ELEMENTS]);

// Standard element names, plus proposed ones browsers have shipped behind flags.
const STANDARD_ELEMENTS = new Set([...htmlTagNames, "portal", "fencedframe", "selectedcontent"]);

// Attributes whose value the browser treats as a URL to load or navigate to.
const URL_ATTRIBUTES = new Set([
  "href", "src", "action", "formaction", "poster", "background", "cite", "longdesc", "data",
  "codebase", "ping", "manifest", "icon", "dynsrc", "lowsrc", "xlink:href"
]);
const SRCSET_ATTRIBUTES = new Set(["srcset", "imagesrcset"]);

// Schemes that run code or open arbitrary content in the page's own origin.
// WHATWG defines javascript:; vbscript: and data: navigation are the legacy
// and current-browser variants of the same thing.
const SCRIPT_SCHEMES = new Set(["javascript", "vbscript", "livescript", "data"]);

// The URL a browser actually uses: tabs and newlines anywhere are removed and
// leading or trailing control characters and spaces are dropped (URL Standard,
// basic URL parser). Entities are already decoded by the HTML parser.
export function browserUrl(value) {
  return String(value ?? "").replace(/[\t\n\r]/g, "").replace(/^[\u0000- ]+|[\u0000- ]+$/g, "");
}

export function schemeOf(value) {
  return /^([a-z][a-z0-9+.-]*):/i.exec(browserUrl(value))?.[1].toLowerCase() || null;
}

export function isScriptUrl(value) {
  return SCRIPT_SCHEMES.has(schemeOf(value));
}

// Where a URL is only fetched as an image or media file, a data: URL is
// inline media: an <img> never runs script, whatever the data holds. A data:
// URL is unsafe where a browser navigates to it or runs it (links, frames,
// objects, forms, scripts).
const MEDIA_SOURCES = new Set(["img", "source", "video", "audio", "track", "picture"]);
export function isScriptUrlIn(value, tag, attribute) {
  const scheme = schemeOf(value);
  if (scheme === "data" && MEDIA_SOURCES.has(tag) && ["src", "srcset", "poster"].includes(attribute)) return false;
  return SCRIPT_SCHEMES.has(scheme);
}

// Whether a CSS value loads a URL or runs code. CSS escapes are decoded
// first, as a browser decodes them ("u\72l(" is "url("), and image-set()
// loads URLs without url().
export function cssLoadsUrl(value) {
  const decoded = String(value)
    .replace(/\\([0-9a-fA-F]{1,6})\s?/g, (match, hex) => String.fromCodePoint(Math.min(parseInt(hex, 16), 0x10ffff) || 0xfffd))
    .replace(/\\(.)/g, "$1")
    .replace(/\/\*[\s\S]*?\*\//g, "");
  return /url\s*\(|image-set\s*\(|image\s*\(|cross-fade\s*\(|element\s*\(|expression\s*\(|@import|behavior\s*:|-moz-binding|javascript:/i.test(decoded);
}

// Every start tag in a piece of HTML, as the browser's tokenizer reads it:
// { tag, attributes: [{ name, value }], raw } with names lowercased and
// values decoded.
export function startTags(html) {
  const text = String(html || "");
  const tags = [];
  const handler = {
    onStartTag(token) {
      const location = token.location;
      tags.push({
        tag: token.tagName === "image" ? "img" : token.tagName,
        attributes: token.attrs.map((attribute) => ({ name: attribute.prefix ? `${attribute.prefix}:${attribute.name}` : attribute.name, value: attribute.value })),
        raw: location ? text.slice(location.startOffset, location.endOffset) : ""
      });
    }
  };
  for (const name of ["onComment", "onDoctype", "onEndTag", "onEof", "onCharacter", "onNullCharacter", "onWhitespaceCharacter", "onParseError"]) {
    handler[name] = () => {};
  }
  const tokenizer = new Tokenizer({ sourceCodeLocationInfo: true }, handler);
  tokenizer.write(text, true);
  return tags;
}

// Problems in a piece of HTML, as short labels naming what was found, such
// as "<iframe>" or "an inline event handler (onerror on <img>)".
export function unsafeHtml(html) {
  const problems = [];
  for (const { tag, attributes, raw } of startTags(html)) {
    if (tag === "svg" || tag === "math" || (STANDARD_ELEMENTS.has(tag) && !SAFE_ELEMENTS.has(tag))) {
      problems.push(`<${tag}>`);
    }
    // GitHub's allowlist keeps <input> only as a task-list checkbox; any other
    // input is a form field asking the reader for data.
    const type = attributes.find((attribute) => attribute.name === "type")?.value;
    if (tag === "input" && String(type || "text").toLowerCase() !== "checkbox") {
      problems.push(`<input type="${type || "text"}">`);
    }
    for (const { name, value } of attributes) {
      if (/^on[a-z]/.test(name)) {
        problems.push(`an inline event handler (${name} on <${tag}>)`);
      } else if (URL_ATTRIBUTES.has(name) && isScriptUrlIn(value, tag, name)) {
        problems.push(`a ${schemeOf(value)}: URL in ${name} on <${tag}>`);
      } else if (SRCSET_ATTRIBUTES.has(name) && value.split(",").some((entry) => isScriptUrlIn(entry.trim().split(/\s+/)[0], tag, "srcset"))) {
        problems.push(`a script URL in ${name} on <${tag}>`);
      } else if (name === "srcdoc") {
        problems.push(`srcdoc on <${tag}>`);
      } else if (name === "style" && cssLoadsUrl(value)) {
        problems.push(`a style attribute that loads a URL (on <${tag}>)`);
      } else if (name === "http-equiv") {
        problems.push(`http-equiv on <${tag}>`);
      }
    }
    // Text inside a tag that only looks like a handler to this tokenizer
    // ("<img/src=x/onerror=alert(1)>" gives src the value "x/onerror=...")
    // can still be read as one by a sanitizer, an exporter or an older
    // engine, so it counts too.
    // Quoted values are left out: no parser reads inside quotes as markup.
    const handlerText = /[\s/"'`]on[a-z]+\s*=/i.exec(raw.replace(/^<[^\s/>]+/, "").replace(/"[^"]*"|'[^']*'/g, '""'));
    if (handlerText && !attributes.some((attribute) => /^on[a-z]/.test(attribute.name))) {
      problems.push(`text that reads as an inline event handler (${handlerText[0].replace(/^[\s/"'`]/, "").replace(/\s*=$/, "")} in <${tag}>)`);
    }
  }
  return [...new Set(problems)];
}

// Images in the HTML that load from another site when the page is viewed.
export function remoteImages(html) {
  return startTags(html)
    .filter(({ tag }) => tag === "img")
    .map(({ attributes }) => browserUrl(attributes.find((attribute) => attribute.name === "src")?.value))
    .filter((src) => /^(?:https?:)?\/\//i.test(src));
}

// Whether a piece of text holds any HTML start tag at all, as a browser reads it.
// MkDocs attr_list ({: onclick="..." } after a link or paragraph) adds the
// attributes to the HTML element it follows, so they are checked as if they
// were written on a tag. Only the attr_list form is read: "{: ...}", or
// "{ ... }" holding #id, .class or key=value, so a {name} placeholder is not.
export function attrListProblems(text) {
  const problems = [];
  for (const match of String(text).matchAll(/\{(:?)[ \t]*([^{}\n]*)\}/g)) {
    const body = match[2];
    if (!match[1] && !/(?:^|\s)(?:[#.][\w-]|[\w:-]+\s*=)/.test(body)) continue;
    const attributes = [...body.matchAll(/([A-Za-z_:][\w:.-]*)\s*=\s*("[^"]*"|'[^']*'|[^\s}]+)/g)]
      .map(([, name, value]) => `${name}=${/^["']/.test(value) ? value : JSON.stringify(value)}`);
    if (attributes.length === 0) continue;
    for (const problem of unsafeHtml(`<span ${attributes.join(" ")}>`)) {
      problems.push(`${problem.replace(/ on <span>/, "")} in a MkDocs attr_list ({:${body.trim().slice(0, 40)}})`);
    }
  }
  return [...new Set(problems)];
}

// Lines and expressions an MDX renderer (Docusaurus reads .md files as MDX
// by default) compiles to JavaScript that runs when the page is built or
// viewed: top-level import and export lines, and {expressions} that call or
// reach something ("{fetch(...)}", "{document.cookie}").
export function mdxProblems(text) {
  const problems = [];
  if (/^(?:export|import)\s+(?:const|let|var|function|default|class|async|\{|\*|[\w$]+\s*(?:,|from\b))/m.test(text)) {
    problems.push("an MDX import or export line");
  }
  for (const match of String(text).matchAll(/\{([^{}\n]*)\}/g)) {
    if (/^:/.test(match[1]) || /(?:^|\s)(?:[#.][\w-]|[\w:-]+\s*=\s*["'\w])/.test(match[1]) && !/[()]/.test(match[1])) continue;
    if (/[\w$\]]\s*\(|=>|\b(?:document|window|globalThis|eval|fetch|import|require|process)\b/.test(match[1])) {
      problems.push(`an MDX expression ({${match[1].trim().slice(0, 40)}})`);
    }
  }
  return [...new Set(problems)];
}

export function hasElements(text) {
  return startTags(text).length > 0;
}
