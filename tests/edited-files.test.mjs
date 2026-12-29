// generate and init never replace a file somebody edited unless told to.
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it } from "vitest";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(repoRoot, "bin", "repodocs.mjs");

let work;
beforeEach(async () => {
  work = await fs.mkdtemp(path.join(os.tmpdir(), "repodocs-edited-"));
});

const at = (...parts) => path.join(work, ...parts);
const read = (...parts) => fs.readFile(at(...parts), "utf8");
function run(...args) {
  const result = spawnSync(process.execPath, [cli, ...args], { cwd: work, encoding: "utf8" });
  return { code: result.status, output: `${result.stdout}${result.stderr}` };
}

async function writeSpec(paths) {
  const operation = (summary) => ({ get: { summary, responses: { 200: { description: "OK" } } } });
  await fs.writeFile(at("spec.json"), JSON.stringify({
    openapi: "3.0.3",
    info: { title: "Library", version: "1.0.0" },
    servers: [{ url: "https://api.library.example.com" }],
    paths: Object.fromEntries(Object.entries(paths).map(([route, summary]) => [route, operation(summary)]))
  }));
}
const generate = (...flags) => run("generate", "spec.json", "out", "--owner", "payments-eng", ...flags);

describe("generate over existing docs", () => {
  const books = ["out", "endpoints", "get-books.md"];
  const loans = ["out", "endpoints", "get-loans.md"];
  const edit = async (file, text = "Edited by an expert.") => fs.appendFile(at(...file), `\n${text}\n`);

  beforeEach(async () => {
    await writeSpec({ "/books": "List books", "/loans": "List loans" });
    expect(generate().code).toBe(0);
    await writeSpec({ "/books": "List all books", "/loans": "List all loans" });
  });

  it("updates pages nobody edited", async () => {
    expect(generate().code).toBe(0);
    expect(await read(...books)).toContain("List all books");
    expect(await read(...loans)).toContain("List all loans");
  });

  it("stops and changes nothing when a page was edited", async () => {
    await edit(books);
    const before = await Promise.all([read(...books), read(...loans), read("out", ".repodocs-generated")]);
    const result = generate();
    expect(result.code).toBe(1);
    expect(result.output).toContain("- out/endpoints/get-books.md");
    expect(result.output).not.toContain("get-loans.md");
    expect(result.output).toContain("--keep-edited");
    expect(result.output).not.toMatch(/\n\s+at /);
    expect(await Promise.all([read(...books), read(...loans), read("out", ".repodocs-generated")])).toEqual(before);
  });

  it("--keep-edited updates the rest, and still protects the page next time", async () => {
    await edit(books);
    const edited = await read(...books);
    const result = generate("--keep-edited");
    expect(result.code).toBe(0);
    expect(result.output).toContain("Left 1 edited page(s)");
    expect(await read(...books)).toBe(edited);
    expect(await read(...loans)).toContain("List all loans");
    expect(generate().code).toBe(1);
    expect(await read(...books)).toBe(edited);
  });

  it("--force replaces the edited page, and the two options cannot be combined", async () => {
    await edit(books);
    expect(generate("--force", "--keep-edited").code).toBe(1);
    expect(await read(...books)).toContain("Edited by an expert.");
    expect(generate("--force").code).toBe(0);
    expect(await read(...books)).not.toContain("Edited by an expert.");
    expect(generate().code).toBe(0);
  });

  it("protects the overview, and pages with no record of who wrote them", async () => {
    await edit(["out", "api-overview.md"]);
    expect(generate().output).toContain("- out/api-overview.md");
    await fs.rm(at("out", ".repodocs-generated"));
    const result = generate();
    expect(result.code).toBe(1);
    expect(result.output).toContain("get-loans.md");
  });

  it("does not take a Windows checkout's line endings for an edit", async () => {
    for (const file of [books, loans, ["out", "api-overview.md"], ["out", ".repodocs-generated"]]) {
      await fs.writeFile(at(...file), (await read(...file)).replace(/\r?\n/g, "\r\n"));
    }
    expect(generate().code).toBe(0);
    expect(await read(...books)).toContain("List all books");
  });

  it("lists pages whose endpoint left the spec, until they are deleted", async () => {
    await writeSpec({ "/books": "List books" });
    const result = generate();
    expect(result.code).toBe(0);
    expect(result.output).toContain("- out/endpoints/get-loans.md");
    await fs.mkdir(at("specs"));
    await fs.copyFile(at("spec.json"), at("specs", "spec.json"));
    expect(run("validate", "out", "--specs", "specs").output).toContain("delete this page");
    await fs.rm(at(...loans));
    expect(generate().output).not.toContain("get-loans.md");
    expect(run("validate", "out", "--specs", "specs").code).toBe(0);
  });
});

describe("init over an existing docs repository", () => {
  const registry = ["docs", "schema", "owners-registry.md"];
  const template = ["docs", "templates", "api", "endpoint-template.md"];

  it("keeps edited files, restores missing ones and adds the examples", async () => {
    run("init", "docs");
    await fs.appendFile(at(...registry), "\n| `lending-team` | Lending |\n");
    const edited = await read(...registry);
    await fs.rm(at(...template));
    const result = run("init", "docs", "--with-examples");
    expect(result.code).toBe(0);
    expect(result.output).toContain("- schema/owners-registry.md");
    expect(result.output).toContain("Left 1 file(s)");
    expect(await read(...registry)).toBe(edited);
    expect(await read(...template)).toContain("# Endpoint");
    await expect(fs.access(at("docs", "examples", "payments-api", "payments-openapi.yaml"))).resolves.toBeUndefined();
    run("init", "docs", "--force");
    expect(await read(...registry)).not.toContain("lending-team");
  });

  it("updates an old file nobody edited", async () => {
    run("init", "docs");
    const { fingerprint } = await import("../scripts/lib/written-files.mjs");
    const record = await read("docs", ".repodocs-files");
    const name = "templates/api/endpoint-template.md";
    await fs.writeFile(at(...template), "An older template.\n");
    await fs.writeFile(at("docs", ".repodocs-files"), record.replace(new RegExp(`^[0-9a-f]{64}  ${name}$`, "m"), `${fingerprint("An older template.\n")}  ${name}`));
    expect(run("init", "docs").output).not.toContain("Left ");
    expect(await read(...template)).toContain("# Endpoint");
  });

  it("does not claim a new template version while older files may remain", async () => {
    run("init", "docs");
    await fs.rm(at("docs", ".repodocs-files"));
    await fs.writeFile(at("docs", ".repodocs-version"), "2.0.0");
    await fs.writeFile(at(...template), "An older template.\n");
    expect(run("init", "docs").code).toBe(0);
    expect(await read("docs", ".repodocs-version")).toBe("2.0.0");
    expect(await read(...template)).toBe("An older template.\n");
  });
});

describe("a new user's first steps", () => {
  it("the example commands that init prints work", async () => {
    const { output } = run("init", "demo", "--with-examples");
    const commands = output.split("\n").map((line) => line.trim()).filter((line) => /^repodocs-ai .*examples\/payments-api/.test(line));
    expect(commands).toHaveLength(2);
    for (const command of commands) {
      const result = run(...command.split(" ").slice(1));
      expect(result.code, result.output).toBe(0);
    }
  });

  it("the starter README explains generate", async () => {
    run("init", "demo");
    expect(await read("demo", "README.md")).toMatch(/repodocs-ai#v[\d.]+ generate openapi\/my-api\.yaml generated --owner/);
  });

  it("no check passes on an empty folder", async () => {
    run("init", "demo");
    const { code, output } = run("validate", "demo/generated", "--specs", "demo/openapi");
    expect(code).toBe(1);
    expect(output).not.toContain("[PASS]");
  });

  it("the owners registry's rejected examples are rejected", async () => {
    run("init", "demo");
    const registry = await read("demo", "schema", "owners-registry.md");
    for (const owner of ["Payments Eng", "payments_eng"]) {
      expect(registry).toContain(`\`${owner}\``);
      await fs.writeFile(at("demo", "docs", "page.md"), `---\ntitle: "Page"\ndescription: "A page"\nservice: "library"\ncomponent: "guide"\nowner: "${owner}"\napi_version: "n/a"\nstatus: draft\ndependencies: []\nlast_reviewed: 2026-01-01\nsecurity_impact: low\n---\n\n# Page\n\n## Overview\n\nText.\n`);
      expect(run("validate", "demo/docs").output).toContain("must be a lowercase slug");
    }
  });
});
