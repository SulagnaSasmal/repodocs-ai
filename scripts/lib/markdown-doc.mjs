// Markdown docs read with a CommonMark + GFM parser (micromark, from the
// unified project) instead of regular expressions.
//
// Sections, tables, headings and code blocks come from the syntax tree, so
// they are found the way a docs site renders them: a pipe inside an escaped
// cell, a fence inside a list, a table with no outer pipes or a heading
// written as underlined text are all read correctly. Positions are offsets
// into the original text, so callers can still quote it.

import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmTable } from "micromark-extension-gfm-table";
import { gfmTableFromMarkdown } from "mdast-util-gfm-table";

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/;

// Parsing is the expensive part and every check asks about the same doc, so
// the last few trees are kept. A section cut from a parsed doc is not parsed
// again: it is a view of the doc's tree (the nodes inside its range), and
// "base" is where it starts in the doc.
const cache = new Map();
const CACHE_SIZE = 64;
const sectionViews = new Map();

function remember(key, value) {
  cache.set(key, value);
  if (cache.size > CACHE_SIZE) {
    cache.delete(cache.keys().next().value);
  }
  return value;
}

export function parseMarkdown(content) {
  const text = String(content ?? "");
  if (cache.has(text)) {
    return cache.get(text);
  }
  const view = sectionViews.get(text);
  if (view) {
    const parent = parseMarkdown(view.parentText);
    const children = parent.tree.children.filter((node) => (node.position?.start?.offset ?? 0) >= view.base && (node.position?.end?.offset ?? 0) <= view.base + text.length);
    return remember(text, { text, base: view.base, tree: { type: "root", children, position: { start: { offset: view.base }, end: { offset: view.base + text.length } } } });
  }
  // Frontmatter is blanked with spaces (newlines kept) so offsets still match the original.
  const source = text.replace(FRONTMATTER, (block) => block.replace(/[^\n]/g, " "));
  let tree;
  try {
    // CommonMark plus GFM tables: the only GFM construct the checks read.
    tree = fromMarkdown(source, { extensions: [gfmTable()], mdastExtensions: [gfmTableFromMarkdown()] });
  } catch {
    tree = { type: "root", children: [], position: { start: { offset: 0 }, end: { offset: source.length } } };
  }
  return remember(text, { text, base: 0, tree });
}

export function visit(node, callback, parent = null) {
  callback(node, parent);
  for (const child of node.children || []) {
    visit(child, callback, node);
  }
}

// Offsets of a node in the text that was asked about (a section starts at its base).
let currentBase = 0;
const startOf = (node) => (node.position?.start?.offset ?? 0) - currentBase;
const endOf = (node) => (node.position?.end?.offset ?? 0) - currentBase;
function useDoc(content) {
  const parsed = parseMarkdown(content);
  currentBase = parsed.base || 0;
  return parsed;
}

// The plain text of a node: what a reader sees, code included.
export function plainText(node) {
  if (node.value !== undefined && node.type !== "html") return node.value;
  return (node.children || []).map(plainText).join("");
}

// Headings in order: depth, plain text, and offsets.
export function headings(content) {
  const { text, tree } = useDoc(content);
  const found = [];
  visit(tree, (node, parent) => {
    if (node.type === "heading" && parent === tree) {
      found.push({ depth: node.depth, text: plainText(node).trim(), raw: text.slice(startOf(node), endOf(node)), start: startOf(node), end: endOf(node) });
    }
  });
  return found;
}

// Level-two sections: from the "## Title" heading to the next heading of
// level one or two.
export function sections(content) {
  const { text } = useDoc(content);
  const all = headings(content);
  return all
    .map((heading, index) => ({ heading, index }))
    .filter(({ heading }) => heading.depth === 2)
    .map(({ heading, index }) => {
      const next = all.slice(index + 1).find((candidate) => candidate.depth <= 2);
      return { title: heading.text, start: heading.start, bodyStart: heading.end, end: next ? next.start : text.length };
    });
}

// The text of the "## title" section, heading included, or null. A heading
// that starts with the title as whole words also counts ("Authentication
// Requirements" for "Authentication") when there is no exact match.
export function sectionText(content, title) {
  const all = sections(content);
  // Titles match in any case ("## Request example").
  const wanted = title.toLowerCase();
  // The response example goes by other names in hand-written docs
  // ("Response JSON", "Example response", "Sample Response"); renaming the
  // heading must not switch the comparison off.
  const alias = wanted === "response example" ? /^(?:(?:example|sample)\s+)?responses?(?:\s+(?:examples?|json|body|samples?|payload))?$/i : null;
  const section = all.find((candidate) => candidate.title.toLowerCase() === wanted) || all.find((candidate) => candidate.title.toLowerCase().startsWith(`${wanted} `))
    || (alias ? all.find((candidate) => alias.test(candidate.title.trim())) : undefined);
  if (!section) {
    return null;
  }
  const parsed = parseMarkdown(content);
  const slice = parsed.text.slice(section.start, section.end);
  sectionViews.set(slice, { parentText: parsed.text, base: (parsed.base || 0) + section.start });
  if (sectionViews.size > CACHE_SIZE * 4) {
    sectionViews.delete(sectionViews.keys().next().value);
  }
  return slice;
}

export function countSections(content, title) {
  return sections(content).filter((candidate) => candidate.title.toLowerCase() === title.toLowerCase()).length;
}

// Fenced code blocks: language, body, whether the fence was closed.
export function fencedCode(content) {
  const { text, tree } = useDoc(content);
  const blocks = [];
  visit(tree, (node) => {
    if (node.type !== "code") return;
    const raw = text.slice(startOf(node), endOf(node));
    // Four spaces before the backticks make an indented code block whose
    // text starts with them (an MkDocs admonition body, say), not a fence.
    const fence = /^ {0,3}(`{3,}|~{3,})/.exec(raw);
    if (!fence) return; // an indented code block
    const lines = raw.split("\n");
    const closing = new RegExp(`^[ \\t]*${fence[1][0] === "`" ? "`" : "~"}{${fence[1].length},}[ \\t]*$`);
    const closed = lines.length > 1 && closing.test(lines[lines.length - 1]);
    blocks.push({ lang: String(node.lang || "").toLowerCase(), info: [node.lang, node.meta].filter(Boolean).join(" "), body: node.value, closed, start: startOf(node), end: endOf(node), fence: fence[1] });
  });
  return blocks;
}

export function indentedCode(content) {
  const { text, tree } = useDoc(content);
  const blocks = [];
  visit(tree, (node) => {
    if (node.type === "code" && !/^ {0,3}(`{3,}|~{3,})/.test(text.slice(startOf(node), endOf(node)))) {
      blocks.push({ body: node.value, start: startOf(node), end: endOf(node) });
    }
  });
  return blocks;
}

// GFM tables: the raw source of each cell (escaped pipes and inline code
// kept), the header separately, and the nearest heading above the table.
export function tables(content) {
  const { text, tree } = useDoc(content);
  const found = [];
  let lastHeading = null;
  visit(tree, (node) => {
    if (node.type === "heading") {
      lastHeading = plainText(node).trim();
    }
    if (node.type !== "table") return;
    const rows = node.children.map((row) => row.children.map((cell) => text.slice(startOf(cell), endOf(cell)).replace(/^\s*\|?\s*/, "").replace(/\s*\|?\s*$/, "").trim()));
    // Each row's source line, for pipe style: GFM accepts a row with or
    // without the outer pipes, but markdownlint (MD055) wants one style per table.
    const lineAt = (offset) => text.slice(text.lastIndexOf("\n", offset - 1) + 1, (text.indexOf("\n", offset) + 1 || text.length + 1) - 1);
    const sourceLines = node.children.map((row) => lineAt(startOf(row)));
    found.push({ header: rows[0] || [], rows: rows.slice(1), cellCounts: node.children.map((row) => row.children.length), sourceLines, start: startOf(node), end: endOf(node), heading: lastHeading });
  });
  return found;
}

// Paragraphs whose text looks like a table GFM did not accept (a separator
// row with the wrong number of cells, say): they render as plain text.
export function brokenTables(content) {
  const { text, tree } = useDoc(content);
  const found = [];
  visit(tree, (node) => {
    if (node.type !== "paragraph") return;
    const raw = text.slice(startOf(node), endOf(node));
    const lines = raw.split("\n");
    if (lines.length >= 2 && lines.some((line) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line) && line.includes("-")) && lines.filter((line) => line.includes("|")).length >= 2) {
      found.push({ raw, start: startOf(node) });
    }
  });
  return found;
}

// The doc as a reader sees its prose: code blocks, inline code and the
// frontmatter blanked out (newlines kept, so line numbers still match).
export function proseOnly(content) {
  const { text, tree } = useDoc(content);
  const ranges = [];
  const frontmatter = FRONTMATTER.exec(text);
  if (frontmatter) ranges.push([0, frontmatter[0].length]);
  visit(tree, (node) => {
    if (node.type === "code" || node.type === "inlineCode") ranges.push([startOf(node), endOf(node)]);
  });
  ranges.sort((left, right) => left[0] - right[0]);
  let out = "";
  let last = 0;
  for (const [start, end] of ranges) {
    if (start < last) continue;
    out += text.slice(last, start) + text.slice(start, end).replace(/[^\n]/g, " ");
    last = end;
  }
  return out + text.slice(last);
}

// Raw HTML as written: the html nodes of the tree (blocks and inline tags).
export function htmlNodes(content) {
  const { tree } = useDoc(content);
  const found = [];
  visit(tree, (node) => {
    if (node.type === "html") found.push({ value: node.value, start: startOf(node), end: endOf(node) });
  });
  return found;
}

// Paragraph text that begins like a heading but is not one ("##Setup").
export function headingLikeParagraphs(content) {
  const { text, tree } = useDoc(content);
  const found = [];
  visit(tree, (node, parent) => {
    if (node.type === "paragraph" && parent === tree) {
      const raw = text.slice(startOf(node), endOf(node));
      if (/^#{1,6}[^\s#]/.test(raw)) found.push({ raw: raw.split("\n")[0], start: startOf(node) });
    }
  });
  return found;
}

// 1-based line number of an offset.
export function lineOf(content, offset) {
  return String(content).slice(0, offset).split("\n").length;
}

// The text with fenced code blocks blanked (newlines kept).
export function withoutFencedCode(content) {
  const { text } = useDoc(content);
  let out = "";
  let last = 0;
  for (const block of fencedCode(content)) {
    out += text.slice(last, block.start) + text.slice(block.start, block.end).replace(/[^\n]/g, " ");
    last = block.end;
  }
  return out + text.slice(last);
}

// The text of every inline code span.
export function inlineCodeSpans(content) {
  const { tree } = useDoc(content);
  const found = [];
  visit(tree, (node) => {
    if (node.type === "inlineCode") found.push(node.value);
  });
  return found;
}

// Inline code spans with their offsets.
export function inlineCode(content) {
  const { tree } = useDoc(content);
  const found = [];
  visit(tree, (node) => {
    if (node.type === "inlineCode") found.push({ value: node.value, start: startOf(node), end: endOf(node) });
  });
  return found;
}

// The [start, end) range of a "## title" section in the text, or null.
export function sectionRange(content, title) {
  const section = sections(content).find((candidate) => candidate.title === title);
  return section ? [section.start, section.end] : null;
}

// Where Markdown links, images, link definitions and autolinks point.
export function linkTargets(content) {
  const { tree } = useDoc(content);
  const found = [];
  visit(tree, (node) => {
    if (node.type === "link" || node.type === "image" || node.type === "definition") {
      found.push({ type: node.type, url: node.url || "", start: startOf(node) });
    }
  });
  return found;
}
