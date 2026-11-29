#!/usr/bin/env node
// Check that a release tag and the repository agree before anything is
// published, and write the release notes from CHANGELOG.md.
//
// Usage: node scripts/verify-release.mjs <tag> [--notes-file <path>]
//   <tag>  such as v2.0.0; defaults to $GITHUB_REF_NAME in GitHub Actions.
//
// Fails when the tag is not v<package.json version>, when package-lock.json
// or TEMPLATE_VERSION names another version, or when CHANGELOG.md has no
// dated section for the version. The release workflow runs this first, so a
// tag pushed by mistake (v2.0.1 while package.json still says 2.0.0) stops
// there instead of publishing a release whose files say something else.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const notesIndex = args.indexOf("--notes-file");
const notesFile = notesIndex === -1 ? null : args[notesIndex + 1];
const positional = args.filter((arg, index) => !arg.startsWith("--") && (notesIndex === -1 || index !== notesIndex + 1));
const tag = positional[0] || process.env.GITHUB_REF_NAME || "";

const problems = [];
const read = (name) => fs.readFile(path.join(repoRoot, name), "utf8");

const pkg = JSON.parse(await read("package.json"));
const lock = JSON.parse(await read("package-lock.json"));
const templateVersion = (await read("TEMPLATE_VERSION")).trim();
const changelog = await read("CHANGELOG.md");
const version = pkg.version;

if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) problems.push(`package.json version '${version}' is not a semantic version`);
if (tag !== `v${version}`) problems.push(`tag '${tag || "(none)"}' does not match package.json version ${version} (expected v${version})`);
if (lock.version !== version || lock.packages?.[""]?.version !== version) problems.push(`package-lock.json says ${lock.version}; run npm install to update it to ${version}`);
if (templateVersion !== version) problems.push(`TEMPLATE_VERSION says ${templateVersion}, not ${version}`);

// The section runs from "## [x.y.z] - date" to the next "## [" heading.
const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const heading = new RegExp(`^## \\[${escaped}\\] - (\\d{4}-\\d{2}-\\d{2})\\s*$`, "m");
const match = heading.exec(changelog);
let notes = "";
if (!match) {
  problems.push(`CHANGELOG.md has no "## [${version}] - YYYY-MM-DD" section`);
} else {
  const rest = changelog.slice(match.index + match[0].length);
  const next = rest.search(/^## \[/m);
  notes = (next === -1 ? rest : rest.slice(0, next)).trim();
  if (!notes) problems.push(`the CHANGELOG.md section for ${version} is empty`);
}

if (problems.length > 0) {
  console.error(`Release ${tag || "(no tag)"} is not ready:\n${problems.map((problem) => `- ${problem}`).join("\n")}`);
  process.exit(1);
}

if (notesFile) await fs.writeFile(notesFile, `${notes}\n`, "utf8");
console.log(`Release v${version} checks out: tag, package.json, package-lock.json, TEMPLATE_VERSION and CHANGELOG.md (${match[1]}) agree.`);
