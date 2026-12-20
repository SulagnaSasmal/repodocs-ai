/**
 * Release-check probes (v2.0.0 retest)
 *
 * The v2.0.0 retest used Ory Kratos, Ory Hydra, GitHub REST, the Train Travel
 * API and a hand-written spec. Train Travel is licensed CC BY-NC-SA, so it is
 * not kept here; tests/fixtures/probes/rail-tickets.yaml reproduces the
 * patterns its findings depended on (allOf responses, a base plus oneOf
 * variants, an anyOf of $refs, mixed auth requirements, an encoded slash in
 * a path value, a Cookie header parameter, a nullable enum, spec prose that
 * breaks markdownlint). These tests generate docs from it, check that fresh
 * docs pass every check, then break copies the way the retest did.
 */

import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(repoRoot, "bin", "repodocs.mjs");
const spec = path.join(repoRoot, "tests", "fixtures", "probes", "rail-tickets.yaml");

const BODY = '{"journey_id":"7d1e2f3a-4b5c-4d6e-8f70-1a2b3c4d5e6f","passenger_name":"Asha Rao","bicycle":false}';
const POST = "generated/endpoints/post-tickets.md";
const GET = "generated/endpoints/get-tickets-ticketid.md";

let work;
let base;
let generateOutput;

async function repodocs(args, cwd) {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [cli, ...args], { cwd, maxBuffer: 64 * 1024 * 1024 });
    return { failed: false, output: `${stdout}${stderr}` };
  } catch (error) {
    return { failed: true, output: `${error.stdout}${error.stderr}` };
  }
}

// A docs repository: the spec, the markdownlint config init writes, and the
// generated docs.
async function docsRepo(name, specFile) {
  const root = path.join(work, name);
  await fs.mkdir(path.join(root, "openapi"), { recursive: true });
  await fs.copyFile(specFile, path.join(root, "openapi", path.basename(specFile)));
  await fs.copyFile(path.join(repoRoot, ".markdownlint.json"), path.join(root, ".markdownlint.json"));
  const generated = await repodocs(["generate", `openapi/${path.basename(specFile)}`, "generated", "--owner", "rail-team"], root);
  return { root, generated };
}

// A copy of the base with edits ({ file: (text) => text }); returns its folder.
async function edited(edits) {
  const target = await fs.mkdtemp(path.join(work, "case-"));
  await fs.cp(base, target, { recursive: true });
  for (const [file, edit] of Object.entries(edits)) {
    const filePath = path.join(target, file);
    const before = await fs.readFile(filePath, "utf8");
    const after = edit(before);
    expect(after, `the edit to ${file} must change it`).not.toBe(before);
    await fs.writeFile(filePath, after, "utf8");
  }
  return target;
}

const validate = (root) => repodocs(["validate", "generated", "--specs", "openapi"], root);
// A function replacement, so "$'" in the new text is not read as a pattern.
const withBody = (replacement) => ({ [POST]: (doc) => doc.replace(`-d '${BODY}'`, () => replacement) });

beforeAll(async () => {
  work = await fs.mkdtemp(path.join(os.tmpdir(), "repodocs-rc200-"));
  const repo = await docsRepo("base", spec);
  base = repo.root;
  generateOutput = repo.generated;
}, 120000);

describe("fresh generated docs (v2.0.0 retest FR01 to FR06, CI01 to CI03)", () => {
  it("generates without errors and passes all five checks", async () => {
    expect(generateOutput.failed, generateOutput.output).toBe(false);
    const result = await validate(base);
    expect(result.failed, result.output).toBe(false);
    expect(result.output).toMatch(/^5 checks: (?!.*(?:skipped|failed)).*\.$/m);
    expect(result.output).toContain("[PASS] Markdown style");
  });

  it("passes the markdownlint CLI the CI workflow runs", async () => {
    const markdownlint = path.join(repoRoot, "node_modules", "markdownlint-cli", "markdownlint.js");
    await expect(execFileAsync(process.execPath, [markdownlint, "--config", ".markdownlint.json", "generated"], { cwd: base })).resolves.toBeDefined();
  });

  it("never writes [object Object], and keeps a path placeholder when the parameter has no example", async () => {
    const doc = await fs.readFile(path.join(base, "generated/endpoints/get-owners-owner-tickets.md"), "utf8");
    expect(doc).not.toMatch(/object%20Object|\[object Object\]/);
    expect(doc).toContain('curl -X GET "https://api.rail.test/v1/owners/{owner}/tickets"');
  });

  it("keeps the variant fields of a base plus oneOf schema", async () => {
    const doc = await fs.readFile(path.join(base, "generated/endpoints/post-items.md"), "utf8");
    expect(doc).toContain('"kind":"physical","weight_kg":0.2');
    expect(doc).not.toContain("left out here");
  });

  it("numbers the auth options when one needs two schemes", async () => {
    const doc = await fs.readFile(path.join(base, GET), "utf8");
    expect(doc).toContain("Use one of these options: (1) both API key in header `X-Api-Key` and HTTP Basic authentication; (2) HTTP Bearer token (JWT).");
  });

  it("generates passing docs from the GitHub REST patterns (FR03, FR05)", async () => {
    const repo = await docsRepo("github-patterns", path.join(repoRoot, "tests", "fixtures", "probes", "github-patterns.yaml"));
    expect(repo.generated.failed, repo.generated.output).toBe(false);
    const result = await validate(repo.root);
    expect(result.failed, result.output).toBe(false);
    const commits = await fs.readFile(path.join(repo.root, "generated/endpoints/get-repos-owner-commits.md"), "utf8");
    expect(commits).not.toMatch(/object%20Object|login=octocat/);
  }, 60000);

  it("writes api_version 'unversioned' for a spec with an empty version, and the docs pass", async () => {
    const text = (await fs.readFile(spec, "utf8")).replace("  version: 2.4.0", '  version: ""');
    const specFile = path.join(work, "unversioned.yaml");
    await fs.writeFile(specFile, text, "utf8");
    const repo = await docsRepo("unversioned", specFile);
    expect(repo.generated.output).toContain('info.version is empty, so the docs say api_version: "unversioned"');
    expect(await fs.readFile(path.join(repo.root, "generated/api-overview.md"), "utf8")).toContain('api_version: "unversioned"');
    const result = await validate(repo.root);
    expect(result.failed, result.output).toBe(false);
  }, 60000);
});

describe("legitimate edits the v2.0.0 retest saw rejected", () => {
  const legit = [
    ["--json (CU22)", withBody(`--json '${BODY}'`)],
    ["--data-binary (CU23)", withBody(`--data-binary '${BODY}'`)],
    ["a double-quoted body (CU13)", withBody(`-d ${JSON.stringify(BODY)}`)],
    ["ANSI-C $'...' quoting (CU12)", withBody(`-d $'${BODY}'`)],
    ["a here-document (CU74)", { [POST]: (doc) => doc.replace(`-d '${BODY}'\n`, `-d @- <<'EOF'\n${BODY}\nEOF\n`) }],
    ["an option after the body on the same line (CU24)", withBody(`-d '${BODY}' -o ticket.json`)],
    ["an option after the body on the next line (CU81)", withBody(`-d '${BODY}' \\\n  -o ticket.json`)],
    ["a pipe to jq (CU18)", withBody(`-d '${BODY}' | jq .`)],
    ["&& after the command (CU58)", withBody(`-d '${BODY}' && echo booked`)],
    ["-H with the value joined (CU72)", { [POST]: (doc) => doc.replace('-H "X-Api-Key: <api-key>"', '-H"X-Api-Key: <api-key>"') }],
    ["--oauth2-bearer (CU33)", { [GET]: (doc) => doc.replace('-H "X-Api-Key: <api-key>" \\\n  -u "<username>:<password>"', '--oauth2-bearer "<token>"') }],
    ["--url-query (CU73)", { [GET]: (doc) => doc.replace('?include=journey" \\', '" \\\n  --url-query "include=journey" \\') }],
    ["CRLF line endings and a byte order mark (FM21, FM22)", { [POST]: (doc) => `﻿${doc.replace(/\n/g, "\r\n")}`, [GET]: (doc) => doc.replace(/\n/g, "\r\n") }],
    ["api_version with a v prefix (FM18)", { [POST]: (doc) => doc.replace('api_version: "2.4.0"', 'api_version: "v2.4.0"') }],
    ["the words 'javascript: links' in a description (FM16)", { [POST]: (doc) => doc.replace(/^description: .*$/m, 'description: "Why javascript: links are refused in ticket notes"') }],
    ["an inline data: PNG image (HL14)", { [POST]: (doc) => doc.replace("## Request Example", '<img src="data:image/png;base64,iVBORw0KGgo=" alt="dot">\n\n## Request Example') }],
    ["a sentence-case section heading (MD49)", { [POST]: (doc) => doc.replace("## Request Example", "## Request example") }],
    ["a bold section heading (MD23)", { [POST]: (doc) => doc.replace("## Request Example", "## **Request Example**") }],
    ["an Endpoint URL written with the server in front (MD58)", { [POST]: (doc) => doc.replace("- URL: `/tickets`", "- URL: `https://api.rail.test/v1/tickets`") }]
  ];
  for (const [name, edits] of legit) {
    it(`accepts ${name}`, async () => {
      const result = await validate(await edited(edits));
      expect(result.failed, result.output).toBe(false);
    }, 60000);
  }
});

describe("breaks the v2.0.0 retest saw pass", () => {
  const breaks = [
    ["an undefined field in an allOf response (EX77)", { [GET]: (doc) => doc.replace('  "passenger_name": "Asha Rao",', '  "passenger_name": "Asha Rao",\n  "seat_number": "12A",') }, "response example field 'seat_number' is not defined"],
    ["a wrong body field type sent with --json (CU66)", withBody(`--json '${BODY.replace('"bicycle":false', '"bicycle":"no"')}'`), "'bicycle' is a string, but the spec says boolean"],
    ["a curl with no URL (CU84)", { [GET]: (doc) => doc.replace('curl -X GET "https://api.rail.test/v1/tickets/2f6c1d0e-8a1b-4c3d-9e2f-0a1b2c3d4e5f?include=journey" \\', "curl -X GET \\") }, "has no URL that could be read"],
    ["typographic quotes around the URL (CU31)", { [GET]: (doc) => doc.replace('"https://api.rail.test/v1/tickets/2f6c1d0e-8a1b-4c3d-9e2f-0a1b2c3d4e5f?include=journey"', "“https://api.rail.test/v1/tickets/2f6c1d0e-8a1b-4c3d-9e2f-0a1b2c3d4e5f?include=journey”") }, "typographic quotes"],
    ["a no-break space between -H and its value (CU76)", { [GET]: (doc) => doc.replace('-H "X-Api-Key', '-H "X-Api-Key') }, "no-break or zero-width space (U+00A0)"],
    ["a backslash followed by a space at the end of a line (CU15)", { [POST]: (doc) => doc.replace('-H "X-Api-Key: <api-key>" \\\n', '-H "X-Api-Key: <api-key>" \\ \n') }, "backslash followed by a space"],
    ["an Authorization scheme with no credential (CU07)", { [GET]: (doc) => doc.replace('-H "X-Api-Key: <api-key>" \\\n  -u "<username>:<password>"', '-H "Authorization: Bearer"') }, "with no credential after the scheme"],
    ["empty Basic credentials (CU44)", { [GET]: (doc) => doc.replace('-u "<username>:<password>"', '-u ""') }, "empty Basic credentials"],
    ["two Authorization headers (CU82)", { [GET]: (doc) => doc.replace('-u "<username>:<password>"', '-u "<username>:<password>" \\\n  -H "Authorization: Bearer <a>" \\\n  -H "Authorization: Bearer <b>"') }, "sends 2 Authorization headers"],
    ["two data options (CU69)", withBody(`-d '${BODY}' -d 'note=late'`), "curl joins them with &"],
    ["-I with -X GET (CU71)", { [GET]: (doc) => doc.replace('-u "<username>:<password>"', '-u "<username>:<password>" -I') }, "uses -I (--head) with -X GET"],
    ["a MkDocs attr_list event handler (HT23)", { [POST]: (doc) => doc.replace("## Request Example", '[Help](https://rail.test/help){: onclick="alert(1)" }\n\n## Request Example') }, "inline event handler (onclick) in a MkDocs attr_list"],
    ["an MDX export line (HT26)", { [POST]: (doc) => doc.replace("## Request Example", "export const leak = fetch('/c?' + document.cookie)\n\n## Request Example") }, "an MDX import or export line"],
    ["an MDX expression (HT25)", { [POST]: (doc) => doc.replace("## Request Example", "{fetch('/c?' + document.cookie)}\n\n## Request Example") }, "an MDX expression"],
    ["a CSS escape that spells url( (HT27)", { [POST]: (doc) => doc.replace("## Request Example", '<span style="background:u\\72l(/t.png)">x</span>\n\n## Request Example') }, "a style attribute that loads a URL"],
    ["CSS image-set() (HT28)", { [POST]: (doc) => doc.replace("## Request Example", "<span style=\"background-image:image-set('/t.png' 1x)\">x</span>\n\n## Request Example") }, "a style attribute that loads a URL"],
    ["a javascript: Markdown link in a frontmatter value (FM28)", { [POST]: (doc) => doc.replace(/^description: .*$/m, 'description: "[Open](javascript:alert(1))"') }, "HTML or a script URL in the frontmatter"],
    ["a response example written as <pre><code> (MD27)", { [GET]: (doc) => doc.replace(/(## Response Example[\s\S]*?)```json\n([\s\S]*?)\n```/, "$1<pre><code>$2</code></pre>") }, "written as HTML (<pre> or <code>)"],
    ["a tilde fence, which the CI lint step rejects (CI04)", { [POST]: (doc) => doc.replace(/```bash\n([\s\S]*?)\n```/, "~~~bash\n$1\n~~~") }, "MD048/code-fence-style"]
  ];
  for (const [name, edits, expected] of breaks) {
    it(`reports ${name}`, async () => {
      const result = await validate(await edited(edits));
      expect(result.failed, result.output).toBe(true);
      expect(result.output).toContain(expected);
    }, 60000);
  }

  it("warns about filler example values such as Swagger UI's \"string\" (PL32, PL34)", async () => {
    const result = await validate(await edited(withBody(`-d '${BODY.replace('"Asha Rao"', '"string"')}'`)));
    expect(result.output).toContain('look like filler ("string" for passenger_name)');
  }, 60000);
});
