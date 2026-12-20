// markdownlint, the same rules the docs repository's CI runs.
//
// init writes .markdownlint.json and a CI step that runs markdownlint-cli
// with it. This module runs the same library (markdownlint, the version
// markdownlint-cli 0.50.1 uses) so that `validate` reports what that step
// will reject, and so that generate can write docs the step accepts.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { applyFixes } from "markdownlint";
import { lint } from "markdownlint/sync";

const CONFIG_NAMES = [".markdownlint.json", ".markdownlint.jsonc"];
const packageConfig = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", ".markdownlint.json");

function readConfig(file) {
  // .jsonc allows comments; strip them outside strings.
  const text = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
  const withoutComments = text.replace(/("(?:[^"\\]|\\.)*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (match, string) => string || "");
  return JSON.parse(withoutComments.replace(/,(\s*[}\]])/g, "$1"));
}

// The nearest markdownlint config above a path: { file, config }, or null.
const found = new Map();
export function lintConfigFor(start) {
  let directory = fs.existsSync(start) && fs.statSync(start).isDirectory() ? path.resolve(start) : path.dirname(path.resolve(start));
  for (let depth = 0; depth < 12; depth += 1) {
    if (found.has(directory)) return found.get(directory);
    for (const name of CONFIG_NAMES) {
      const file = path.join(directory, name);
      if (fs.existsSync(file)) {
        // markdownlint-cli (the CI lint step) cannot read a config that
        // starts with a byte-order mark, though this module can.
        const bom = fs.readFileSync(file, "utf8").startsWith("\uFEFF");
        const result = { file, config: readConfig(file), bom };
        found.set(directory, result);
        return result;
      }
    }
    const parent = path.dirname(directory);
    if (parent === directory) break;
    directory = parent;
  }
  return null;
}

// The config RepoDocs AI ships (and init copies), for docs with none above them.
export function defaultLintConfig() {
  return readConfig(packageConfig);
}

// Rule violations in a piece of Markdown: [{ line, rule, description, detail }].
export function lintMarkdown(text, config) {
  const results = lint({ strings: { doc: text }, config, handleRuleFailures: true }).doc || [];
  return results.map((result) => ({
    line: result.lineNumber,
    rule: result.ruleNames.join("/"),
    description: result.ruleDescription,
    detail: result.errorDetail || result.errorContext || "",
    raw: result
  }));
}

// Markdown brought in line with the rules: markdownlint's own fixes, then the
// rules it cannot fix, which spec descriptions copied into generated docs
// often break:
// - MD036, a paragraph that is only emphasis, reads as a heading: the
//   emphasis is dropped and the text kept.
// - MD028, two blockquotes separated by a blank line (two GitHub alerts in a
//   row): an HTML comment between them keeps them apart.
// - MD052, a reference link whose definition is missing ("[1]"): its
//   brackets are escaped, so it shows as written.
// - MD059, link text such as "here" or "Link": the text becomes the link's
//   address without its scheme ("stripe.com/docs/x").
export function fixMarkdown(text, config) {
  const first = lintMarkdown(text, config);
  if (first.length === 0) return text;
  let current = applyFixes(text, first.map((violation) => violation.raw));
  // The two unfixable rules show up in the first pass; most docs have
  // neither, so most docs are linted once.
  const unfixable = /MD036|MD028|MD059|MD052/;
  if (!first.some((violation) => unfixable.test(violation.rule))) return current;
  for (let pass = 0; pass < 4; pass += 1) {
    const violations = lintMarkdown(current, config).filter((violation) => unfixable.test(violation.rule));
    if (violations.length === 0) break;
    const lines = current.split("\n");
    for (const violation of violations.sort((left, right) => right.line - left.line)) {
      const index = violation.line - 1;
      if (/MD036/.test(violation.rule)) {
        lines[index] = lines[index].replace(/^(\s*)(\*\*|__|\*|_)(.+)\2\s*$/, "$1$3");
      } else if (/MD028/.test(violation.rule) && lines[index].trim() === "") {
        lines.splice(index, 1, "", "<!-- -->", "");
      } else if (/MD052/.test(violation.rule)) {
        // A reference link whose definition the spec text left out ("[1]",
        // "[list]") is shown as the bracketed text it is.
        const label = /definition: "([^"]+)"/.exec(violation.detail)?.[1];
        if (label) {
          const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          lines[index] = lines[index].replace(new RegExp(`(?<!\\\\)\\[(${escaped})\\](?!\\()`, "gi"), "\\[$1\\]");
        }
      } else if (/MD059/.test(violation.rule)) {
        // "[here](https://stripe.com/docs/x)" reads as "stripe.com/docs/x".
        const text = /\[\[?([^\]]+)\]?\]/.exec(violation.detail)?.[1];
        if (text) {
          lines[index] = lines[index].replace(new RegExp(`\\[${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]\\(([^)\\s]+)\\)`, "g"), (match, url) => `[${url.replace(/^https?:\/\//, "").replace(/\/$/, "")}](${url})`);
        }
      }
    }
    current = lines.join("\n");
  }
  return current;
}
