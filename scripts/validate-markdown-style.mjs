#!/usr/bin/env node
// Markdown style: the markdownlint rules of the nearest .markdownlint.json
// above the docs, the file init writes and the docs repository's CI lint step
// uses. A doc that passes here passes that step.
//
//   node scripts/validate-markdown-style.mjs <docs folder...> [--specs <folder>]
import fs from "node:fs/promises";
import path from "node:path";
import { assertPathsExist, exitWithTargetError, parseTargets } from "./lib/cli-targets.mjs";
import { lintConfigFor, lintMarkdown } from "./lib/markdown-lint.mjs";
import { readText } from "./lib/text-file.mjs";

async function markdownFiles(target) {
  const stat = await fs.stat(target);
  if (stat.isFile()) return target.endsWith(".md") ? [target] : [];
  const entries = await fs.readdir(target, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && !/(^|[\\/])node_modules([\\/]|$)/.test(entry.parentPath || entry.path || ""))
    .map((entry) => path.join(entry.parentPath || entry.path, entry.name))
    .sort();
}

let targets;
try {
  targets = parseTargets();
  await assertPathsExist(targets.docPaths, "Docs path");
} catch (error) {
  exitWithTargetError(error);
}

const errors = [];
const warnings = [];
let checked = 0;
const configsUsed = new Set();
for (const docPath of targets.docPaths) {
  let config;
  try {
    config = lintConfigFor(docPath);
  } catch (error) {
    errors.push(`the .markdownlint.json above ${path.relative(process.cwd(), docPath) || "."} could not be read: ${String(error?.message || error).split("\n")[0]}`);
    continue;
  }
  const files = await markdownFiles(docPath);
  if (!config) {
    warnings.push(`${path.relative(process.cwd(), docPath) || "."}: no .markdownlint.json was found above the docs, so Markdown style was not checked. init creates one; add it to check what the CI lint step will check`);
    continue;
  }
  configsUsed.add(path.relative(process.cwd(), config.file) || config.file);
  if (config.bom) {
    errors.push(`${path.relative(process.cwd(), config.file) || config.file}: starts with a byte-order mark, which markdownlint-cli in the CI lint step cannot read (it exits with a JSON error); save the file as UTF-8 without a BOM`);
  }
  for (const file of files) {
    checked += 1;
    for (const violation of lintMarkdown(await readText(file), config.config)) {
      errors.push(`${path.relative(process.cwd(), file)}:${violation.line}: ${violation.rule} ${violation.description}${violation.detail ? ` [${violation.detail}]` : ""}`);
    }
  }
}

if (checked === 0 && errors.length === 0 && warnings.length === 0) {
  console.error(`No Markdown files found in ${targets.docPaths.map((docPath) => path.relative(process.cwd(), docPath) || ".").join(", ")}. Nothing was checked, so no result is reported.`);
  process.exit(1);
}
if (errors.length > 0) {
  console.error("Markdown style check failed (the CI lint step would fail the same way):\n");
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}
const summary = configsUsed.size > 0 ? `Checked ${checked} Markdown files against ${[...configsUsed].join(", ")}` : "Markdown style was not checked";
console.log(warnings.length > 0 ? `${summary}, with ${warnings.length} warning(s) to resolve before publishing.\n\n${warnings.map((warning) => `- ${warning}`).join("\n")}` : `${summary}.`);
