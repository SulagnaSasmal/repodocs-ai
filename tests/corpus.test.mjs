/**
 * Regression corpus
 *
 * Each fresh-agent release check writes hundreds of deliberate breaks and
 * legitimate edits. Earlier rounds threw them away, so nothing stopped an old
 * gap from coming back. Here they are kept as data: a frozen baseline of docs,
 * and for each case the patch it applies and the verdict it got when it was
 * frozen.
 *
 * A case may get better, never worse:
 * - a break that was CAUGHT must stay CAUGHT;
 * - a break that was WARN-ONLY must stay WARN-ONLY or become CAUGHT;
 * - a break that was MISSED may become anything (improvements are listed);
 * - a legitimate edit or control that was OK must stay OK.
 *
 * Add a corpus by freezing a new release check's cases in tests/corpus/<name>/.
 */

import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { applyPatch } from "diff";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(repoRoot, "bin", "repodocs.mjs");

const corpora = [
  {
    name: "velo-v1.2.6",
    bases: {
      A: { spec: "tests/fixtures/third-party/velo-payments.yaml", folders: ["generated", "docs"] },
      B: { spec: "tests/fixtures/probes/ledger-features.json", folders: ["generated"] }
    }
  },
  {
    // The v2.0.0 release check's cases on its hand-written Acme spec. Its
    // Train Travel cases are not kept (that spec is CC BY-NC-SA); the
    // patterns they found are in tests/release-check-200.test.mjs.
    name: "acme-v2.0.0",
    bases: {
      A: { spec: "tests/fixtures/probes/acme-inventory.yaml", folders: ["generated"] }
    }
  }
];

const rank = { MISSED: 0, "WARN-ONLY": 1, CAUGHT: 2 };
const bulletLines = (output) => output.split("\n").map((line) => line.trim()).filter((line) => line.startsWith("- "));
// Count-only lines change whenever rows are added or removed; they do not name a defect.
const countLine = /: \d+ ('Needs SME input' label|example value)/;
const normalise = (line) => line.replace(countLine, (match, what) => `: N ${what}`);

async function validate(root, folders) {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [cli, "validate", ...folders, "--specs", "openapi"], { cwd: root, maxBuffer: 32 * 1024 * 1024 });
    return { code: 0, output: `${stdout}${stderr}` };
  } catch (error) {
    return { code: error.code ?? 1, output: `${error.stdout}${error.stderr}` };
  }
}

for (const corpus of corpora) {
  const corpusDir = path.join(repoRoot, "tests", "corpus", corpus.name);
  const cases = JSON.parse(await fs.readFile(path.join(corpusDir, "cases.json"), "utf8"));
  const work = await fs.mkdtemp(path.join(os.tmpdir(), `repodocs-corpus-${corpus.name}-`));
  const baselines = {};
  const improvements = [];

  describe.concurrent(`regression corpus ${corpus.name}`, () => {
    beforeAll(async () => {
      for (const [base, settings] of Object.entries(corpus.bases)) {
        const root = path.join(work, `baseline-${base}`);
        await fs.cp(path.join(corpusDir, `baseline-${base}`), root, { recursive: true });
        await fs.mkdir(path.join(root, "openapi"), { recursive: true });
        await fs.copyFile(path.join(repoRoot, settings.spec), path.join(root, "openapi", path.basename(settings.spec)));
        const result = await validate(root, settings.folders);
        if (result.code !== 0) {
          throw new Error(`baseline ${base} of ${corpus.name} no longer passes:\n${result.output.slice(-3000)}`);
        }
        baselines[base] = { root, raw: new Set(bulletLines(result.output)), lines: new Set(bulletLines(result.output).map(normalise)) };
      }
    }, 120000);

    afterAll(async () => {
      if (improvements.length > 0) {
        console.log(`${corpus.name}: ${improvements.length} case(s) now better than when frozen:\n${improvements.join("\n")}`);
      }
      await fs.rm(work, { recursive: true, force: true });
    });

    for (const testCase of cases) {
      it(`${testCase.id} (${testCase.kind}, frozen as ${testCase.verdict}): ${testCase.description}`, async () => {
        const base = baselines[testCase.base];
        const root = await fs.mkdtemp(path.join(work, "case-"));
        await fs.cp(base.root, root, { recursive: true });
        const touched = [];
        for (const edit of testCase.edits) {
          const filePath = path.join(root, edit.file);
          touched.push(path.basename(edit.file));
          if (edit.delete) {
            await fs.rm(filePath);
            continue;
          }
          const before = edit.create ? "" : await fs.readFile(filePath, "utf8");
          const after = applyPatch(before, edit.patch);
          expect(after, `patch for ${edit.file} must apply`).not.toBe(false);
          await fs.mkdir(path.dirname(filePath), { recursive: true });
          await fs.writeFile(filePath, after, "utf8");
        }
        const result = await validate(root, corpus.bases[testCase.base].folders);
        await fs.rm(root, { recursive: true, force: true });
        // For placeholder cases a changed count ("3 'Needs SME input' labels") is the signal itself.
        const newLines = testCase.category === "placeholder"
          ? bulletLines(result.output).filter((line) => !base.raw.has(line))
          : bulletLines(result.output).filter((line) => !base.lines.has(normalise(line)) && !countLine.test(line));
        const naming = newLines.some((line) => touched.some((file) => line.includes(file)));

        if (testCase.kind === "break") {
          const verdict = result.code !== 0 ? "CAUGHT" : naming ? "WARN-ONLY" : "MISSED";
          if (rank[verdict] > rank[testCase.verdict]) {
            improvements.push(`  ${testCase.id}: ${testCase.verdict} -> ${verdict}`);
          }
          expect(rank[verdict], `${testCase.id} was ${testCase.verdict} when frozen and is now ${verdict}:\n${result.output.slice(-1500)}`).toBeGreaterThanOrEqual(rank[testCase.verdict]);
        } else {
          const verdict = result.code !== 0 ? "REJECTED" : naming ? "WARN" : "OK";
          expect(verdict, `${testCase.id} (a ${testCase.kind}) must stay OK:\n${result.output.slice(-1500)}`).toBe("OK");
        }
      }, 120000);
    }
  });
}
