import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertPathsExist, displayPath, exitWithTargetError, parseTargets } from "./lib/cli-targets.mjs";
import { characterFor } from "./lib/code-points.mjs";
import { brokenTables, fencedCode, headingLikeParagraphs, headings, htmlNodes, indentedCode, lineOf, linkTargets, proseOnly, tables } from "./lib/markdown-doc.mjs";
import { attrListProblems, browserUrl, hasElements, isScriptUrl, mdxProblems, remoteImages, schemeOf, unsafeHtml } from "./lib/html-safety.mjs";
import { readText } from "./lib/text-file.mjs";
import { warningSummary } from "./lib/warning-summary.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");

const targetDirectories = ["examples", "generated"];

// Link targets that would run script once a renderer decodes entities and
// drops the whitespace browsers ignore: inline links, reference definitions
// and href attributes.
// The HTML tags in a piece of text, read the way a browser reads them: from
// "<" and a letter to the next ">" outside quotes. One pass, so a run of
// "<a <a <a" with no ">" cannot make every check rescan the rest of the page.
// Every start tag in a piece of text, as written, for counting block
// elements left open (the browser closes them silently, so the parsed tree
// cannot show it).
function htmlTags(text) {
  const tags = [];
  let index = text.indexOf("<");
  while (index !== -1 && index < text.length) {
    if (/[A-Za-z]/.test(text[index + 1] || "")) {
      let quote = null;
      let end = index + 1;
      for (; end < text.length; end += 1) {
        const character = text[end];
        if (quote) {
          if (character === quote) quote = null;
        } else if (character === '"' || character === "'") {
          quote = character;
        } else if (character === ">") {
          break;
        }
      }
      tags.push(text.slice(index, Math.min(end + 1, text.length)));
      index = text.indexOf("<", end + 1);
    } else {
      index = text.indexOf("<", index + 1);
    }
  }
  return tags;
}

// Markdown mistakes that change what renders: an unclosed code fence (the
// rest of the page becomes code), more than one H1, and table rows that do
// not match their header.
// Markdown that renders differently from how it reads, found in the syntax
// tree a CommonMark + GFM parser builds (the way a docs site reads it).
function markdownProblems(content) {
  const problems = [];
  for (const block of fencedCode(content)) {
    const line = lineOf(content, block.start);
    if (!block.closed) {
      problems.push(`the code fence opened on line ${line} is never closed, so the rest of the page renders as code`);
    }
    // "```json" inside an open block is text, so the block above was probably
    // never closed and everything since renders as code.
    block.body.split("\n").forEach((bodyLine, index) => {
      const inner = /^(`{3,}|~{3,})[A-Za-z]/.exec(bodyLine);
      if (inner && inner[1][0] === block.fence[0] && inner[1].length >= block.fence.length) {
        problems.push(`line ${line + index + 1} opens a code block inside the one opened on line ${line}; that block is probably missing its closing fence`);
      }
    });
  }
  const h1Count = headings(content).filter((heading) => heading.depth === 1).length;
  if (h1Count > 1) {
    problems.push(`has ${h1Count} H1 headings; a page should have one`);
  }
  for (const paragraph of headingLikeParagraphs(content)) {
    problems.push(`line ${lineOf(content, paragraph.start)} ("${paragraph.raw.slice(0, 30)}") needs a space after the #, or it renders as text`);
  }
  for (const block of indentedCode(content)) {
    if (/^#{1,6}\s/.test(block.body)) {
      problems.push(`line ${lineOf(content, block.start)} is a heading indented four spaces, which renders as a code block`);
    }
  }
  // Tables GFM did not accept, which render as plain text.
  for (const broken of brokenTables(content)) {
    const lines = broken.raw.split("\n");
    const header = lines[0].trim();
    const count = (line) => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).length;
    const separator = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(lines[1] || "");
    problems.push(separator
      ? `the table starting "${header.slice(0, 40)}" has ${count(lines[0])} header cells but ${count(lines[1])} in its separator row, so it renders as plain text`
      : `the table starting "${header.slice(0, 40)}" has no separator row (| --- |) under its header, so it renders as plain text`);
  }
  // GFM renders a row with or without the outer pipes, but the docs
  // repository's CI runs markdownlint, whose MD055 rule fails a table that
  // mixes the two styles.
  for (const table of tables(content)) {
    const leading = (line) => /^\s*\|/.test(line);
    const trailing = (line) => /\|\s*$/.test(line);
    const [header = "", ...rows] = table.sourceLines;
    const odd = rows.find((line) => leading(line) !== leading(header) || trailing(line) !== trailing(header));
    if (odd !== undefined) {
      const differs = leading(odd) !== leading(header) ? (leading(header) ? "does not start with a pipe" : "starts with a pipe") : trailing(header) ? "does not end with a pipe" : "ends with a pipe";
      problems.push(`the table starting "${header.trim().slice(0, 40)}" mixes pipe styles: the row "${odd.trim().slice(0, 40)}" ${differs}, unlike the header (markdownlint MD055 fails this)`);
    }
  }
  const text = content;
  for (const paragraphLines of pipeOnlyParagraphs(content)) {
    problems.push(`the table starting "${paragraphLines[0].trim().slice(0, 40)}" has no separator row (| --- |) under its header, so it renders as plain text`);
  }
  for (const table of tables(content)) {
    const startLine = lineOf(text, table.start);
    table.cellCounts.slice(1).forEach((cells, index) => {
      if (cells !== table.cellCounts[0]) {
        problems.push(`table row ${startLine + index + 2} has ${cells} cells but its header has ${table.cellCounts[0]}; an unescaped "|" or a missing cell breaks the row`);
      }
    });
  }
  // An HTML comment left open hides everything after it.
  if (htmlNodes(content).some((node) => node.value.includes("<!--") && node.value.lastIndexOf("-->") < node.value.lastIndexOf("<!--"))) {
    problems.push(`an HTML comment (<!--) is never closed, so the rest of the page does not render`);
  }
  return problems;
}

// Paragraphs made only of "| a | b |" lines with no separator: a table
// written without its | --- | row.
function pipeOnlyParagraphs(content) {
  const prose = proseOnly(content);
  const found = [];
  for (const block of prose.split(/\n\s*\n/)) {
    const lines = block.split("\n").filter((line) => line.trim() !== "");
    if (lines.length >= 2 && lines.every((line) => /^\s*\|.*\|\s*$/.test(line)) && !lines.some((line) => /^\s*\|?\s*:?-{3,}/.test(line))) {
      found.push(lines);
    }
  }
  return found;
}

const placeholderPatterns = [
  /\{endpoint-name\}/g,
  /\{feature-name\}/g,
  /GET\|POST\|PUT\|PATCH\|DELETE/g,
  /Replace with actual [^.\n]+/g,
  // Anywhere, code included: a TODO in a sample is unfinished work in the doc.
  /\bTODO\b/g,
  /\bFIXME\b/g,
  /\blorem ipsum\b/gi
];

// Checked only in prose: in a code block, {{name}} is template syntax and
// <insert> may be a real tag in an example.
const prosePlaceholderPatterns = [
  /<insert[^>]*>/i,
  /<your[-_ ][^>\n]{1,40}>/i,
  /\{\{[^}]*\}\}/,
  /\binsert (?:a |an |the |your )?(?:description|text|content|value|example|details?|summary|name)(?: here)?\b/i,
  // TBD in prose only: in code it can be a real value, such as an enum member.
  /\bTBD\b/i,
  /\bT\.B\.D\b/i,
  /\bto be determined\b/i,
  /\bfill (?:me in|(?:this )?in later)\b/i,
  /\b(?:description|text|content|details|summary) goes here\b/i,
  /\?\?[^?\n]{1,40}\?\?/,
  // "Coming soon." on its own line, standing in for content.
  /^\s*coming soon\.?\s*$/im
];

const validHttpMethods = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);

// Required sections for endpoint docs — use prefix matching to allow naming variants.
// "## Authentication" catches both "## Authentication" and "## Authentication Requirements".
// "## Response" catches "## Response Schema", "## Response Example", etc.
// "## Error" catches "## Error Codes", "## Error Responses", "## Error Handling".
const requiredEndpointSectionPrefixes = [
  { prefix: "## Authentication", label: "Authentication" },
  { prefix: "## Response", label: "Response" },
  { prefix: "## Error", label: "Error Codes / Error Responses" }
];

// Suspicious status code combinations — logged as warnings, not errors.
const suspiciousStatusRules = [
  {
    methodPattern: /- Method: `POST`/,
    statusPattern: /`200`/,
    message: "POST returning 200 — expected 201 for resource creation. Verify this is intentional."
  },
  {
    methodPattern: /- Method: `GET`/,
    statusPattern: /`201`/,
    message: "GET returning 201 — unexpected for a read operation."
  },
  {
    methodPattern: /- Method: `DELETE`/,
    statusPattern: /`201`/,
    message: "DELETE returning 201 — unexpected for a delete operation."
  }
];

async function directoryExists(directory) {
  try {
    await fs.access(directory);
    return true;
  } catch {
    return false;
  }
}

async function collectMarkdownFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(fullPath)));
      continue;
    }

    if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(fullPath);
    }
  }

  return files;
}

function extractLines(content) {
  return content.split("\n");
}

// Instruction lines from the shipped templates, such as "Summarize the feature
// in plain language." A doc that still contains one was not finished.
async function loadTemplateText() {
  const templateFiles = await directoryExists(path.join(repoRoot, "templates"))
    ? await collectMarkdownFiles(path.join(repoRoot, "templates"))
    : [];
  const instructionLines = new Set();
  const descriptions = new Set();
  const headingsByComponent = new Map();
  for (const file of templateFiles) {
    const text = await readText(file);
    const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const description = frontmatter?.[1].match(/^description:\s*"?(.+?)"?\s*$/m)?.[1];
    const component = frontmatter?.[1].match(/^component:\s*"?([^"\n]+?)"?\s*$/m)?.[1];
    if (component && component !== "endpoint" && component !== "api") {
      // A component two templates share says nothing about which one a doc used.
      // Several templates may share a component; keep them all and match by overlap.
      headingsByComponent.set(component, [...(headingsByComponent.get(component) || []), headings(text).filter((heading) => heading.depth === 2).map((heading) => heading.text)]);
    }
    if (description) {
      descriptions.add(description.trim());
    }
    const body = frontmatter ? text.slice(frontmatter[0].length) : text;
    for (const line of body.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed.length >= 25 && /^[A-Z]/.test(trimmed) && !/^[#|>`-]/.test(trimmed) && !trimmed.includes("{")) {
        instructionLines.add(trimmed);
      }
    }
  }
  return { instructionLines, descriptions, headingsByComponent };
}

// One warning for a problem shared by several pages.
function onPages(problem, pages, advice) {
  if (pages.length === 1) return `${pages[0]}: ${problem}. ${advice}`;
  const more = pages.length > 5 ? ` and ${pages.length - 5} more` : "";
  return `${problem}, on ${pages.length} pages: ${pages.slice(0, 5).join(", ")}${more}. ${advice}`;
}

// The owners listed in the nearest schema/owners-registry.md above a doc.
const registryCache = new Map();
async function ownersRegistryFor(filePath) {
  let directory = path.dirname(filePath);
  for (let depth = 0; depth < 8; depth += 1) {
    const candidate = path.join(directory, "schema", "owners-registry.md");
    if (registryCache.has(candidate)) {
      return registryCache.get(candidate);
    }
    try {
      const text = await readText(candidate);
      const owners = new Set([...text.matchAll(/^\|\s*`([a-z0-9][a-z0-9-]*)`\s*\|/gm)].map((match) => match[1]));
      const registry = { path: candidate, owners };
      registryCache.set(candidate, registry);
      return registry;
    } catch {
      const parent = path.dirname(directory);
      if (parent === directory) {
        return null;
      }
      directory = parent;
    }
  }
  return null;
}

async function main() {
  const markdownFiles = [];
  let targets;
  try {
    targets = parseTargets();
    await assertPathsExist(targets.docPaths, "Docs path");
  } catch (error) {
    exitWithTargetError(error);
  }

  // With path arguments, validate exactly those paths. Without arguments,
  // validate this repository's own examples/ and generated/ folders.
  const directoriesToCheck = targets.userMode
    ? targets.docPaths
    : targetDirectories.map((relativeDirectory) => path.join(repoRoot, relativeDirectory));

  for (const directory of directoriesToCheck) {
    if (!(await directoryExists(directory))) {
      continue;
    }

    const stats = await fs.stat(directory);
    if (stats.isFile()) {
      if (directory.endsWith(".md")) {
        markdownFiles.push(directory);
      }
      continue;
    }

    markdownFiles.push(...(await collectMarkdownFiles(directory)));
  }

  const displayRoot = targets.userMode ? targets.baseDirectory : repoRoot;
  const checkedLabel = directoriesToCheck.map((directory) => displayPath(directory, displayRoot)).join(", ");

  if (markdownFiles.length === 0) {
    console.error(`No Markdown files found in ${checkedLabel}. Nothing was checked, so no result is reported.`);
    process.exitCode = 1;
    return;
  }

  const errors = [];
  const warnings = [];
  let ownersUnchecked = false;
  // Owner problems, grouped: one missed step can affect every page.
  const unlistedOwners = new Map();
  const unassignedPages = [];

  const templateText = targets.userMode ? await loadTemplateText() : { instructionLines: new Set(), descriptions: new Set(), headingsByComponent: new Map() };

  for (const filePath of markdownFiles) {
    const content = await readText(filePath);
    const relativePath = displayPath(filePath, displayRoot);
    const lines = extractLines(content);

    // Unfinished template text: the instructions are still in the doc.
    const leftover = content.split(/\r?\n/).map((line) => line.trim()).filter((line) => templateText.instructionLines.has(line));
    if (leftover.length > 0) {
      errors.push(`${relativePath}: ${leftover.length} line(s) of template instructions left in, for example "${leftover[0]}"`);
    }
    const docDescription = content.match(/^---\r?\n[\s\S]*?^description:\s*"?(.+?)"?\s*$/m)?.[1]?.trim();
    if (docDescription && templateText.descriptions.has(docDescription)) {
      errors.push(`${relativePath}: the description is still the template's ("${docDescription}")`);
    }

    // Placeholder patterns
    for (const pattern of placeholderPatterns) {
      const matches = content.match(pattern);
      if (matches && matches.length > 0) {
        errors.push(`${relativePath}: unresolved placeholder content detected (${matches[0]})`);
      }
    }

    // Prose: the text outside frontmatter, fenced code blocks (any fence
    // length) and code spans, which are shown as text.
    // What a reader sees as prose: no frontmatter, code blocks or inline code.
    const prose = proseOnly(content);

    // Placeholders a person leaves while drafting, in prose.
    // ("XXX" is not one: it is an ISO currency code and a common format mask.)
    for (const [pattern, label] of [[/\[(?:PLACEHOLDER|TBD|TODO|INSERT[^\]]*)\]/i, null], [/\btodo:/i, null], ...prosePlaceholderPatterns.map((pattern) => [pattern, null])]) {
      const found = prose.match(pattern);
      if (found) {
        errors.push(`${relativePath}: unresolved placeholder content detected (${label || found[0]})`);
      }
    }

    // Section structure. A short page may have none; it is worth a look, not a failure.
    if (!content.includes("## ")) {
      warnings.push(`${relativePath}: no ## section headings`);
    }
    // The page title: Docusaurus can fall back on the frontmatter title, other renderers cannot.
    if (!headings(content).some((heading) => heading.depth === 1)) {
      warnings.push(`${relativePath}: no # title heading`);
    }

    // Markdown that renders differently from how it reads.
    markdownProblems(content).forEach((problem) => errors.push(`${relativePath}: ${problem}`));
    // An MkDocs admonition ("!!! note") indents its body four spaces, which
    // CommonMark, and so markdownlint here and in the CI lint step, reads
    // as an indented code block (MD046).
    const admonition = /^(?:!!!|\?\?\?\+?)[ \t]+[A-Za-z]/m.exec(prose);
    if (admonition && indentedCode(content).length > 0) {
      warnings.push(`${relativePath}: line ${lineOf(prose, admonition.index)} starts an MkDocs admonition; markdownlint reads its indented body as an indented code block (MD046), here and in the CI lint step. If your site renders admonitions, set "MD046": false in .markdownlint.json`);
    }

    // Endpoint-specific checks — only run when the doc identifies an HTTP method
    const isEndpointDoc = /- Method: `[A-Z]+`/.test(content);

    if (isEndpointDoc) {
      // HTTP method validity
      const methodMatch = content.match(/- Method: `([^`]+)`/);
      if (methodMatch && !validHttpMethods.has(methodMatch[1])) {
        errors.push(
          `${relativePath}: invalid HTTP method '${methodMatch[1]}' — ` +
          `expected one of ${[...validHttpMethods].join(", ")}`
        );
      }

      // Required section headings (prefix match). The Response section is
      // needed to compare the doc with the spec; the others are warnings.
      // Headings are read from the syntax tree as plain text, in any case:
      // "## **Request Example**", "## Request example" and a setext heading
      // all name the section.
      const levelTwo = headings(content).filter((heading) => heading.depth === 2).map((heading) => heading.text.toLowerCase());
      const hasHeading = (title) => levelTwo.some((text) => text.startsWith(title.toLowerCase()));
      for (const { prefix, label } of requiredEndpointSectionPrefixes) {
        const found = hasHeading(prefix.replace(/^##\s+/, "").trim());
        if (!found) {
          (label === "Response" ? errors : warnings).push(
            `${relativePath}: missing required section '${label}' ` +
            `(expected a heading starting with '${prefix}')`
          );
        }
      }

      // Example section — accepts multiple naming conventions
      const hasExample = ["Code Example", "Example", "Request Example", "Examples"].some(hasHeading);
      if (!hasExample) {
        errors.push(
          `${relativePath}: missing required section 'Code Example' ` +
          `(expected '## Code Example', '## Example', or '## Request Example')`
        );
      }

      // Suspicious status code warnings
      // Generated docs take their statuses from the spec, which the OpenAPI
      // check compares; this heuristic is for hand-written docs.
      const generated = /^description:\s*"Generated endpoint documentation for /m.test(content);
      // With --specs, the OpenAPI check compares statuses with the spec, so the heuristic stays quiet.
      for (const rule of generated || targets.specPaths?.length > 0 ? [] : suspiciousStatusRules) {
        if (rule.methodPattern.test(content) && rule.statusPattern.test(content)) {
          warnings.push(`${relativePath}: ${rule.message}`);
        }
      }
    }

    // Owner not in the docs repository's owners registry.
    const owner = content.match(/^owner:\s*"?([^"\n]+?)"?\s*$/m)?.[1];
    if (targets.userMode && owner && owner !== "unassigned") {
      const registry = (await ownersRegistryFor(filePath)) || (await ownersRegistryFor(path.join(targets.baseDirectory, "index.md")));
      if (!registry) {
        ownersUnchecked = true;
      }
      if (registry && registry.owners.size > 0 && !registry.owners.has(owner)) {
        const problem = `owner '${owner}' is not listed in ${displayPath(registry.path, displayRoot)}`;
        if (!unlistedOwners.has(problem)) unlistedOwners.set(problem, []);
        unlistedOwners.get(problem).push(relativePath);
      }
    }

    // HTML that runs script, loads content or redirects on a docs site that
    // renders raw HTML. The prose (code blocks and code spans left out) is
    // parsed the way a browser parses it and checked against an allowlist;
    // see scripts/lib/html-safety.mjs.
    const unsafe = unsafeHtml(prose);
    // A sanitizer that strips tags can put a split tag back together
    // ("<scr<script>ipt>" becomes "<script>"), so the literal text is refused
    // even where a browser alone would not run it.
    unsafe.push(...attrListProblems(prose), ...mdxProblems(prose));
    if (/<\s*script\b/i.test(prose)) unsafe.push("<script>");
    if (/<\s*iframe\b/i.test(prose)) unsafe.push("<iframe>");
    // An image is fetched, never run or navigated to, so a data: image is
    // inline media; a data: link is still refused.
    const inlineImage = (url, isImage) => isImage && schemeOf(url) === "data";
    for (const link of linkTargets(content)) {
      if (isScriptUrl(link.url) && !inlineImage(link.url, link.type === "image")) {
        unsafe.push(`a ${schemeOf(link.url)}: Markdown ${link.type === "image" ? "image" : "link"}`);
      }
    }
    // Markdown renderers differ on what makes a link: CommonMark refuses a
    // destination with a tab in it, Python-Markdown (MkDocs) may not. Anything
    // written as a link target counts, however a renderer reads it.
    const decodeTarget = (target) => target.replace(/&#x([0-9a-f]+);?/gi, (match, hex) => characterFor(parseInt(hex, 16))).replace(/&#(\d+);?/g, (match, decimal) => characterFor(Number(decimal))).replace(/&colon;/gi, ":").replace(/[\t ]/g, "");
    const writtenTargets = [
      ...[...prose.matchAll(/(!?)\[(?:[^\]\\]|\\.)*\]\(\s*<?([^)>\s]*(?:[\t ][^)>\s]*)*)/g)].map((match) => ({ target: decodeTarget(match[2]), image: match[1] === "!" })),
      ...[...prose.matchAll(/^\s{0,3}\[[^\]]+\]:\s*<?(\S+)/gm)].map((match) => ({ target: decodeTarget(match[1]), image: false }))
    ];
    for (const { target, image } of writtenTargets) {
      if (isScriptUrl(target) && !inlineImage(target, image)) unsafe.push(`a ${schemeOf(target)}: Markdown link`);
    }
    // An image from another site loads when the page is viewed (a tracking pixel).
    if (remoteImages(prose).length > 0) {
      warnings.push(`${relativePath}: an <img> loads from another site when the page is viewed; host images with the docs`);
    }
    // A Markdown image loads from another site just the same.
    if (linkTargets(content).some((link) => link.type === "image" && /^(?:https?:)?\/\//i.test(link.url.trim()))) {
      warnings.push(`${relativePath}: a Markdown image loads from another site when the page is viewed; host images with the docs`);
    }
    // A block-level HTML element left open swallows the Markdown after it.
    const tags = htmlTags(prose);
    for (const tag of ["div", "details", "table", "section", "aside", "blockquote"]) {
      const opened = tags.filter((candidate) => new RegExp(`^<${tag}(?:[\\s/>]|$)`, "i").test(candidate)).length;
      const closed = (prose.match(new RegExp(`</${tag}\\s*>`, "gi")) || []).length;
      if (opened > closed) {
        errors.push(`${relativePath}: a <${tag}> is opened ${opened} time${opened === 1 ? "" : "s"} but closed ${closed} time${closed === 1 ? "" : "s"}, so the Markdown after it may not render`);
      }
    }
    // Frontmatter values end up in page titles, meta tags and links (a theme
    // may render migration_guide as one), so they carry no HTML elements and
    // no script URLs.
    const frontmatterText = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] || "";
    const frontmatterValues = frontmatterText.split(/\r?\n/).map((line) => line.replace(/^\s*(?:-\s+)?[A-Za-z_][\w-]*\s*:\s?/, "").trim().replace(/^(["'])([\s\S]*)\1$/, "$2"));
    // A value is dangerous where a theme uses it as a URL (the whole value) or
    // renders it as Markdown (a link or autolink inside it). Words such as
    // "javascript: links" in a sentence are text.
    const markdownTargets = (value) => [...value.matchAll(/\]\(\s*<?([^)>\s]+)/g), ...value.matchAll(/<([a-z][a-z0-9+.-]*:[^>\s]+)>/gi)].map((match) => match[1]);
    const scriptValue = (value) => /^(?:javascript|vbscript|livescript)\s*:/i.test(browserUrl(value)) || /^data:[a-z]+\/[a-z0-9.+-]+/i.test(browserUrl(value)) || markdownTargets(value).some((target) => isScriptUrl(target));
    const htmlValue = (value) => unsafeHtml(value).length > 0 || (/<\s*(?:a|img)\b/i.test(value) && hasElements(value));
    if (frontmatterValues.some((value) => htmlValue(value) || scriptValue(value))) {
      unsafe.push("HTML or a script URL in the frontmatter");
    }
    if (unsafe.length > 0) {
      errors.push(`${relativePath}: unsafe HTML that would run script on a docs site: ${[...new Set(unsafe)].join(", ")}`);
    }

    // A {name} placeholder in the example URL: the spec gave no example value.
    // <name> (or %3Cname%3E once encoded) counts too; <api-key> and <token> are credential placeholders the reader fills in.
    const curlUrl = content.match(/curl\b[^\n"]*"(https?:\/\/[^"]+)"/)?.[1] || "";
    const decodedUrl = curlUrl.replace(/%3C/gi, "<").replace(/%3E/gi, ">");
    const urlPlaceholders = [
      ...[...curlUrl.matchAll(/\{([^}]+)\}/g)].map((match) => match[1]),
      ...[...decodedUrl.matchAll(/<([A-Za-z][A-Za-z0-9_.-]*)>/g)].map((match) => match[1]).filter((name) => !/^(api-key|token|access-token|key)$/i.test(name))
    ];
    if (urlPlaceholders.length > 0) {
      warnings.push(`${relativePath}: the request example URL still has placeholder(s) ${urlPlaceholders.map((name) => `{${name}}`).join(", ")}. Add examples to the spec or edit the doc before publication`);
    }

    // Hand-written docs: the sections of the template for this component are all present.
    const component = content.match(/^component:\s*"?([^"\n]+?)"?\s*$/m)?.[1];
    const docHeadings = new Set(content.split(/\r?\n/).filter((line) => /^## /.test(line)).map((line) => line.slice(3).trim()));
    const templateHeadings = (templateText.headingsByComponent?.get(component) || [])
      .map((candidate) => ({ candidate, overlap: candidate.filter((heading) => docHeadings.has(heading)).length }))
      .sort((left, right) => right.overlap - left.overlap)[0]?.candidate;
    if (templateHeadings && !/^description:\s*"Generated /m.test(content)) {
      const headings = docHeadings;
      // generate leaves Performance Notes out when the spec has none.
      const missing = templateHeadings.filter((heading) => !headings.has(heading) && heading !== "Performance Notes");
      // Only a doc that follows the template for at least half its sections
      // was written from it; any other doc with the same component is a
      // different kind of page.
      const followed = templateHeadings.length - missing.length;
      // At least a third of the template's sections, and two or more.
      if (missing.length > 0 && followed >= Math.max(2, Math.ceil(templateHeadings.length / 3))) {
        warnings.push(`${relativePath}: missing section(s) from the ${component} template: ${missing.join(", ")}`);
      }
    }

    // Generated frontmatter default: nobody owns this doc yet.
    if (/^owner:\s*"?unassigned"?\s*$/m.test(content)) {
      unassignedPages.push(relativePath);
    }

    // Generated placeholder values: the spec gave no example for these fields.
    // Only in code blocks: a JSON example with "value" in it, not prose.
    const codeOnly = fencedCode(content).map((block) => block.body).join("\n");
    const placeholderValueCount = (codeOnly.match(/":\s*"value"/g) || []).length;
    if (placeholderValueCount > 0) {
      warnings.push(
        `${relativePath}: ${placeholderValueCount} example value(s) are the placeholder "value". Add examples to the spec or edit the doc before publication`
      );
    }

    // Filler values left from a tool or a quick edit: Swagger UI's default
    // "string", and foo, bar, baz, qux. A field that names a type ("type":
    // "string") is not counted.
    const fillers = [...codeOnly.matchAll(/"([^"]*)":\s*"(string|foo|bar|baz|qux)"/g)].filter((match) => !/^(?:type|format|kind|data_?type|value_?type|schema_?type)$/i.test(match[1]));
    if (fillers.length > 0) {
      warnings.push(
        `${relativePath}: ${fillers.length} example value(s) look like filler (${[...new Set(fillers.map((match) => `"${match[2]}"`))].join(", ")} for ${[...new Set(fillers.map((match) => match[1]))].slice(0, 5).join(", ")}). Use realistic values before publication`
      );
    }

    // Needs SME input tracking (warning — must be zero before publication)
    const smeCount = (content.match(/Needs SME input/g) || []).length;
    if (smeCount > 0) {
      warnings.push(
        `${relativePath}: ${smeCount} 'Needs SME input' label(s) — resolve before publication`
      );
    }
  }

  // First in the list, since one change can clear them for many pages.
  const ownerWarnings = [...unlistedOwners].map(([problem, pages]) => onPages(problem, pages, "Add it there, or correct the owner in the frontmatter"));
  if (unassignedPages.length > 0) {
    ownerWarnings.push(onPages("owner is 'unassigned'", unassignedPages, "Set it with --owner when generating, or edit the frontmatter"));
  }
  warnings.unshift(...ownerWarnings);

  if (ownersUnchecked) {
    warnings.push("owners were not checked: no schema/owners-registry.md was found above the docs. Add one to check owner names");
  }

  // One write per stream, then let Node exit on its own, so no line is lost
  // when the output is a pipe.
  if (errors.length > 0) {
    let report = "";
    if (errors.length > 0) {
      report += `Documentation quality validation failed:\n\n${errors.map((error) => `- ${error}`).join("\n")}\n`;
    }
    if (warnings.length > 0) {
      report += `\nDocumentation quality warnings:\n\n${warningSummary(warnings)}${warnings.map((warning) => `- ${warning}`).join("\n")}\n`;
    }
    process.stderr.write(report);
    process.exitCode = 1;
    return;
  }

  if (warnings.length > 0) {
    process.stderr.write(`\nDocumentation quality warnings:\n\n${warningSummary(warnings)}${warnings.map((warning) => `- ${warning}`).join("\n")}\n`);
  }

  const checksRun = "placeholders, leftover template text, required sections, examples, suspicious status codes, SME labels, placeholder example values, owners, unsafe HTML, broken Markdown";
  if (warnings.length > 0) {
    console.log(
      `\nStructure checks passed for ${markdownFiles.length} Markdown files in ${checkedLabel} (${checksRun}), ` +
      `with ${warnings.length} warning(s) to resolve before publishing. Accuracy against the OpenAPI spec is checked separately.`
    );
  } else {
    console.log(
      `Structure checks passed for ${markdownFiles.length} Markdown files in ${checkedLabel} (${checksRun}). ` +
      `Accuracy against the OpenAPI spec is checked separately.`
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
