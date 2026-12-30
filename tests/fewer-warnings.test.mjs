// Warnings a new user sees: none caused by the generator itself, and a long
// list starts with a count of each type.
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it } from "vitest";
import { warningSummary } from "../scripts/lib/warning-summary.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let work;
beforeEach(async () => {
  work = await fs.mkdtemp(path.join(os.tmpdir(), "repodocs-warnings-"));
  await fs.mkdir(path.join(work, "specs"));
});
function run(...args) {
  const result = spawnSync(process.execPath, [path.join(repoRoot, "bin", "repodocs.mjs"), ...args], { cwd: work, encoding: "utf8" });
  return { code: result.status, output: `${result.stdout}${result.stderr}` };
}
async function generate(paths) {
  await fs.writeFile(path.join(work, "specs", "api.json"), JSON.stringify({
    openapi: "3.0.3", info: { title: "Library", version: "1.0.0" }, servers: [{ url: "https://api.library.example.com" }], paths
  }));
  expect(run("generate", "specs/api.json", "out", "--owner", "payments-eng").code).toBe(0);
}
const page = (name) => fs.readFile(path.join(work, "out", "endpoints", name), "utf8");
const validate = () => run("validate", "out", "--specs", "specs");
const get = (extra = {}) => ({ get: { summary: "List books", responses: { 200: { description: "OK" } }, ...extra } });

describe("Performance Notes", () => {
  it("is left out when the spec has no notes, with no warning about it", async () => {
    await generate({ "/books": get(), "/old": get({ deprecated: true }) });
    expect(await page("get-books.md")).not.toMatch(/Performance Notes|Needs SME input/);
    expect(await page("get-old.md")).toMatch(/\n\n## Deprecation\n/);
    const { code, output } = validate();
    expect(code).toBe(0);
    expect(output).not.toContain("get-books.md");
  });

  it("is written when the spec has notes", async () => {
    await generate({ "/books": get({ "x-performance-notes": "Cache for a minute." }) });
    expect(await page("get-books.md")).toContain("## Performance Notes\n\nCache for a minute.\n");
  });

  it("is not reported missing after someone rewrites the description", async () => {
    run("init", "docs");
    await generate({ "/books": get() });
    const text = (await page("get-books.md")).replace(/^description:.*/m, 'description: "Lists the books"');
    await fs.writeFile(path.join(work, "docs", "generated", "books.md"), text);
    expect(run("validate", "docs/generated").output).not.toContain("Performance Notes");
  });
});

describe("owner warnings", () => {
  const paths = Object.fromEntries(Array.from({ length: 7 }, (_, index) => [`/books${index}`, get()]));
  const generateAs = async (...owner) => {
    run("init", "docs");
    await generate(paths);
    expect(run("generate", "specs/api.json", "docs/generated", ...owner).code).toBe(0);
    return run("validate", "docs/generated", "--specs", "specs").output.split("\n").filter((line) => /^ *- .*owner/.test(line));
  };

  it("report an owner missing from the registry once, with the page count, and first", async () => {
    const lines = await generateAs("--owner", "api-team");
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/owner 'api-team' is not listed in docs\/schema\/owners-registry\.md, on 8 pages: docs\/generated\/api-overview\.md, .* and 3 more\. Add it there/);
    const first = run("validate", "docs/generated").output.split("\n").find((line) => /^ *- /.test(line));
    expect(first).toBe(lines[0]);
    await fs.appendFile(path.join(work, "docs", "schema", "owners-registry.md"), "\n| Owner Identifier | Team |\n| --- | --- |\n| `api-team` | API |\n");
    expect(run("validate", "docs/generated").output).not.toContain("api-team");
  });

  it("report pages with no owner once", async () => {
    const lines = await generateAs();
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("owner is 'unassigned', on 8 pages: ");
  });

  it("name the page when only one has the problem", async () => {
    await generateAs("--owner", "payments-eng");
    const file = path.join(work, "docs", "generated", "endpoints", "get-books1.md");
    await fs.writeFile(file, (await fs.readFile(file, "utf8")).replace("payments-eng", "ghost-team"));
    expect(run("validate", "docs/generated").output).toContain("- docs/generated/endpoints/get-books1.md: owner 'ghost-team' is not listed in docs/schema/owners-registry.md. Add it there");
  });
});

describe("the count of warnings by type", () => {
  it("comes before a long list, and adds up to the total", async () => {
    await generate(Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`/books${index}/{id}`, get({ parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }] })])));
    const { code, output } = validate();
    expect(code).toBe(0);
    expect(output).toMatch(/12 {2}request URL with a placeholder/);
    expect(output.indexOf("Warnings by type:")).toBeLessThan(output.indexOf("- out/endpoints/"));
    const section = output.slice(output.indexOf("Warnings by type:"), output.indexOf("Every warning:"));
    const total = [...section.matchAll(/^\s+(\d+) {2}\S/gm)].reduce((sum, match) => sum + Number(match[1]), 0);
    expect(total).toBe(Number(output.match(/with (\d+) warning\(s\)/)[1]));
  });

  it("is left out of a short list, and puts unknown types last", () => {
    expect(warningSummary(["a.md: something"])).toBe("");
    const rows = warningSummary([...Array(9).fill("a.md: something new"), ...Array(2).fill("a.md: owner is 'unassigned'. Set it")]).split("\n").filter((line) => /^ +\d/.test(line));
    expect(rows).toEqual(["  2  no owner set: generate with --owner", "  9  other"]);
  });
});
