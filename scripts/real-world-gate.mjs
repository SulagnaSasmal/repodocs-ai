#!/usr/bin/env node
// The real-world gate: for each public OpenAPI file in
// tests/real-world/specs.json, download it (pinned by commit, checked by
// sha256), generate docs from it with the CLI and validate them, the way an
// adopter would. Every spec must generate, pass all five checks, and stay
// inside the time and size limits.
//
//   node scripts/real-world-gate.mjs [name ...] [--cache DIR] [--keep DIR]
//
// --cache  where downloads are kept between runs (default .cache/real-world)
// --keep   keep each workspace under DIR instead of a temporary folder

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile, copyFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "bin", "repodocs.mjs");

function parseArgs(argv) {
  const options = { names: [], cache: path.join(root, ".cache", "real-world"), keep: null };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--cache" || arg === "--keep") {
      const value = argv[index + 1];
      if (!value) throw new Error(`${arg} needs a folder`);
      options[arg.slice(2)] = path.resolve(value);
      index += 1;
    } else if (arg.startsWith("--")) {
      throw new Error(`unknown option ${arg}`);
    } else {
      options.names.push(arg);
    }
  }
  return options;
}

const sha256 = (buffer) => createHash("sha256").update(buffer).digest("hex");

// The spec's bytes, from the cache when they match the pinned hash.
async function fetchSpec(entry, cacheDir) {
  const cached = path.join(cacheDir, `${entry.sha256.slice(0, 16)}-${entry.file}`);
  if (existsSync(cached)) {
    const bytes = await readFile(cached);
    if (sha256(bytes) === entry.sha256) return cached;
  }
  const response = await fetch(entry.url);
  if (!response.ok) {
    throw new Error(`download failed: ${response.status} ${response.statusText} for ${entry.url}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const actual = sha256(bytes);
  if (actual !== entry.sha256) {
    throw new Error(`sha256 mismatch for ${entry.url}: expected ${entry.sha256}, got ${actual}`);
  }
  await mkdir(cacheDir, { recursive: true });
  await writeFile(cached, bytes);
  return cached;
}

// Runs the CLI; resolves with the exit code, output and seconds taken.
function run(args, cwd, limitSeconds) {
  return new Promise((resolve) => {
    const started = process.hrtime.bigint();
    const child = spawn(process.execPath, [cli, ...args], { cwd, env: { ...process.env, NO_COLOR: "1" } });
    let output = "";
    child.stdout.on("data", (chunk) => { output += chunk; });
    child.stderr.on("data", (chunk) => { output += chunk; });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, limitSeconds * 1000);
    child.on("close", (code) => {
      clearTimeout(timer);
      const seconds = Number(process.hrtime.bigint() - started) / 1e9;
      resolve({ code: timedOut ? null : code, timedOut, output, seconds });
    });
  });
}

async function folderBytes(folder) {
  let total = 0;
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    total += entry.isDirectory() ? await folderBytes(full) : (await stat(full)).size;
  }
  return total;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const manifest = JSON.parse(await readFile(path.join(root, "tests", "real-world", "specs.json"), "utf8"));
  const unknown = options.names.filter((name) => !manifest.specs.some((entry) => entry.name === name));
  if (unknown.length > 0) {
    throw new Error(`no spec named ${unknown.join(", ")} in tests/real-world/specs.json`);
  }
  const selected = options.names.length > 0 ? manifest.specs.filter((entry) => options.names.includes(entry.name)) : manifest.specs;
  const results = [];

  for (const entry of selected) {
    const limits = { ...manifest.limits, ...(entry.limits || {}) };
    const result = { name: entry.name, problems: [] };
    results.push(result);
    let workspace;
    try {
      const specPath = await fetchSpec(entry, options.cache);
      workspace = options.keep ? path.join(options.keep, entry.name) : await mkdtemp(path.join(os.tmpdir(), `repodocs-gate-${entry.name}-`));
      await rm(workspace, { recursive: true, force: true });
      await mkdir(path.join(workspace, "openapi"), { recursive: true });
      await copyFile(specPath, path.join(workspace, "openapi", entry.file));
      // The lint config init writes, so the Markdown style check runs as it
      // does in an adopter's repository.
      await copyFile(path.join(root, ".markdownlint.json"), path.join(workspace, ".markdownlint.json"));

      const generated = await run(["generate", `openapi/${entry.file}`, "generated", "--owner", "real-world-gate"], workspace, limits.generateSeconds);
      result.generateSeconds = generated.seconds;
      if (generated.timedOut) result.problems.push(`generate took longer than ${limits.generateSeconds}s`);
      else if (generated.code !== 0) result.problems.push(`generate exited ${generated.code}:\n${generated.output.trim().split("\n").slice(-15).join("\n")}`);

      if (result.problems.length === 0) {
        const megabytes = (await folderBytes(path.join(workspace, "generated"))) / 1024 / 1024;
        result.megabytes = megabytes;
        if (megabytes > limits.outputMegabytes) result.problems.push(`generated ${megabytes.toFixed(1)} MB, over the ${limits.outputMegabytes} MB limit`);
        const validated = await run(["validate", "generated", "--specs", "openapi"], workspace, limits.validateSeconds);
        result.validateSeconds = validated.seconds;
        result.summary = validated.output.trim().split("\n").pop();
        if (validated.timedOut) result.problems.push(`validate took longer than ${limits.validateSeconds}s`);
        else if (validated.code !== 0) {
          // The failed checks, with their first findings.
          const failed = validated.output.split("\n").filter((line, index, lines) => /^\[FAIL\]/.test(line) || (/^\s+- /.test(line) && lines.slice(Math.max(0, index - 40), index).some((previous) => /^\[FAIL\]/.test(previous))));
          result.problems.push(`validate exited ${validated.code}:\n${failed.slice(0, 25).join("\n")}`);
        }
      }
    } catch (error) {
      result.problems.push(error.message);
    } finally {
      if (workspace && !options.keep) await rm(workspace, { recursive: true, force: true });
    }
    const timing = [result.generateSeconds && `generate ${result.generateSeconds.toFixed(0)}s`, result.megabytes !== undefined && `${result.megabytes.toFixed(1)} MB`, result.validateSeconds && `validate ${result.validateSeconds.toFixed(0)}s`].filter(Boolean).join(", ");
    console.log(`${result.problems.length === 0 ? "PASS" : "FAIL"} ${entry.name}${timing ? ` (${timing})` : ""}${result.summary ? `: ${result.summary}` : ""}`);
    for (const problem of result.problems) console.log(problem.replace(/^/gm, "  "));
  }

  const failed = results.filter((result) => result.problems.length > 0);
  console.log(`\n${results.length - failed.length} of ${results.length} real-world specs passed.`);
  process.exitCode = failed.length > 0 ? 1 : 0;
}

main().catch((error) => {
  console.error(`real-world gate: ${error.message}`);
  process.exitCode = 1;
});
