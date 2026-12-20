#!/usr/bin/env node
// Install the package the way a user gets it and run the CLI end to end.
//
// Tests run against the repository checkout, which has every file and every
// dev dependency. A user gets only what `npm pack` puts in the tarball and
// only the runtime dependencies. This script packs the tarball, installs it
// into an empty project, and runs init, generate and validate from there, so
// a file missing from "files" or a dependency listed under devDependencies
// fails here instead of on a user's machine.
//
// Usage: node scripts/check-package.mjs
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { npmCommand } from "./lib/npm-command.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { version } = JSON.parse(await fs.readFile(path.join(repoRoot, "package.json"), "utf8"));

function step(message) {
  console.log(`\n== ${message}`);
}

function fail(message, output = "") {
  console.error(`check-package: ${message}${output ? `\n${output}` : ""}`);
  process.exit(1);
}

const work = await fs.mkdtemp(path.join(os.tmpdir(), "repodocs-package-"));
try {
  step("npm pack");
  const packed = JSON.parse(execFileSync(...npmCommand(["pack", "--json", "--pack-destination", work]), { cwd: repoRoot, encoding: "utf8" }));
  const tarball = path.join(work, packed[0].filename);
  console.log(`${packed[0].filename}: ${packed[0].entryCount} files, ${Math.round(packed[0].size / 1024)} KB`);

  step("install the tarball into an empty project");
  const project = path.join(work, "project");
  await fs.mkdir(project);
  await fs.writeFile(path.join(project, "package.json"), JSON.stringify({ name: "package-check", private: true }), "utf8");
  execFileSync(...npmCommand(["install", "--no-audit", "--no-fund", "--omit=dev", tarball]), { cwd: project, stdio: "inherit" });

  const cli = path.join(project, "node_modules", "repodocs-ai", "bin", "repodocs.mjs");
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: project, encoding: "utf8" });

  step("repodocs-ai --help names the packed version");
  const help = run("--help");
  if (help.status !== 0 || !help.stdout.includes(`RepoDocs AI ${version}`)) {
    fail(`--help should exit 0 and print "RepoDocs AI ${version}"`, `${help.stdout}${help.stderr}`);
  }

  step("init, generate and validate a docs repository");
  const init = run("init", "site");
  if (init.status !== 0) fail("init failed", `${init.stdout}${init.stderr}`);
  await fs.mkdir(path.join(project, "site", "openapi"), { recursive: true });
  await fs.copyFile(
    path.join(project, "node_modules", "repodocs-ai", "examples", "openapi", "payments-openapi.yaml"),
    path.join(project, "site", "openapi", "payments-openapi.yaml")
  );
  const generate = run("generate", "site/openapi/payments-openapi.yaml", "site/generated", "--owner", "payments-team");
  if (generate.status !== 0) fail("generate failed", `${generate.stdout}${generate.stderr}`);
  const validate = run("validate", "site/generated", "--specs", "site/openapi");
  if (validate.status !== 0) fail("validate failed on freshly generated docs", `${validate.stdout}${validate.stderr}`);

  step("validate fails on a broken doc");
  const generated = path.join(project, "site", "generated");
  const docs = (await fs.readdir(generated, { recursive: true })).filter((name) => name.endsWith(".md") && name.includes("endpoints"));
  if (docs.length === 0) fail("generate wrote no endpoint docs");
  const target = path.join(generated, docs[0]);
  await fs.appendFile(target, '\n<iframe src="https://evil.example"></iframe>\n', "utf8");
  const broken = run("validate", "site/generated", "--specs", "site/openapi");
  if (broken.status === 0 || !`${broken.stdout}${broken.stderr}`.includes("unsafe HTML")) {
    fail("validate should fail and report unsafe HTML", `${broken.stdout}${broken.stderr}`);
  }

  console.log(`\nThe packed ${version} tarball installs and runs: init, generate and validate work, and a broken doc fails.`);
} finally {
  await fs.rm(work, { recursive: true, force: true });
}
