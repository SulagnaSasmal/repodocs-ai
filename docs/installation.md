# Installation Guide

## Goal

Install the `repodocs-ai` command, set up a docs repository, generate docs from an OpenAPI spec, and validate them.

## Prerequisites

- Node.js 22.12 or later (`node --version`)
- npm
- Git, if you want to push the docs repository to GitHub

## Install

On Windows, use Command Prompt to copy the commands in this guide as written. In PowerShell, you may need to add `.cmd` to each one: see [If PowerShell Blocks the Command](#if-powershell-blocks-the-command).

```bash
npm install -g github:SulagnaSasmal/repodocs-ai#v2.2.0
repodocs-ai --version
```

To run a command once without installing, use `npx --yes github:SulagnaSasmal/repodocs-ai#v2.2.0 <command>`. Run `repodocs-ai help` for every command. Paths resolve from the folder you run the command in.

### If PowerShell Blocks the Command

With the default security setting on Windows, PowerShell stops `npm` and `repodocs-ai` with "running scripts is disabled on this system". Use Command Prompt, where every command works as written.

To stay in PowerShell, type `npm.cmd`, `npx.cmd` and `repodocs-ai.cmd` in place of `npm`, `npx` and `repodocs-ai`. Do this for every command in this guide, and for the commands the tool prints. For example:

```powershell
npm.cmd install -g github:SulagnaSasmal/repodocs-ai#v2.2.0
repodocs-ai.cmd --version
repodocs-ai.cmd init demo-docs --with-examples
```

## Try the Example First

If you have no OpenAPI spec to hand, use the payments example:

```bash
repodocs-ai init demo-docs --with-examples
repodocs-ai generate demo-docs/examples/payments-api/payments-openapi.yaml demo-docs/generated --owner payments-eng
repodocs-ai validate demo-docs/generated --specs demo-docs/examples/payments-api
```

All five checks should pass. `--specs` names the folder that holds the spec, which here is the example's own folder.

## Set Up a Docs Repository

```bash
repodocs-ai init company-docs
```

This creates `company-docs/` with:

- `templates/`, `prompts/`, `diagrams/`, `schema/` and `validation/`
- empty `openapi/`, `generated/` and `docs/` folders
- `.github/workflows/docs-validate.yml`, which runs the checks in CI
- `.github/CODEOWNERS` with example rules to replace, a pull request template, and `.markdownlint.json`
- a starter `README.md`

It does not run `git init` or create the GitHub repository. Add `--with-examples` to also copy the payments example set.

Then add your team to `company-docs/schema/owners-registry.md`. Write the name in lowercase with hyphens, such as `payments-eng`. The quality check warns about an owner that is not in that list.

You can run `init` again later. It leaves files you edited as they are and lists them. Add `--force` to replace them with the originals. A docs repository created with version 2.1.1 or earlier has no record of what `init` wrote, so files that differ from the current ones are left as they are too.

## Generate Docs From Your Spec

Put your OpenAPI 3.x file in `company-docs/openapi/`, then:

```bash
repodocs-ai generate company-docs/openapi/my-api.yaml company-docs/generated --owner payments-eng
```

`--owner` sets the `owner` field in the generated frontmatter. Without it, the owner is `unassigned` and the quality check warns about it. Generated docs are drafts for SME review: sections the spec does not describe say `Needs SME input`.

### When the Spec Changes

Run the same `generate` command again. Pages nobody edited are updated. If a page was edited, `generate` stops, changes nothing and lists it. Then choose:

- `--keep-edited` updates the other pages and leaves the edited ones as they are. Run `validate` afterwards to see where an edited page no longer matches the spec.
- `--force` replaces the edited pages too. The edits are lost.

`generate` tells edited pages from untouched ones with a small file it writes, `generated/.repodocs-generated`. Commit it with the docs. Docs generated with version 2.1.1 or earlier have no such file, so the first run after upgrading may list pages you did not edit. If you edited none of them, use `--force` once.

If an endpoint leaves the spec, its page stays. `generate` lists it so that you can delete it, and `validate` fails until you do.

## Validate

```bash
repodocs-ai validate company-docs/generated --specs company-docs/openapi
```

Each check reports PASS, WARN, FAIL or SKIP and names the folder it checked. The command exits with a non-zero code when a check fails. A skipped check, for example because you left out `--specs`, does not fail the run unless you add `--strict`. Add `company-docs/docs` once you have hand-written docs.

## Write Docs by Hand

1. Copy a template from `templates/` into `company-docs/docs/`.
2. Fill in the frontmatter fields described in `schema/metadata-frontmatter.md`. Empty required fields fail validation.
3. Validate the folder with `repodocs-ai validate company-docs/docs`.

## Turn On CI

Push `company-docs` to GitHub. The workflow in `.github/workflows/docs-validate.yml` runs on every pull request and on every push to `main`. It validates `generated/` and `docs/` against `openapi/`, with the same RepoDocs AI version that created the repository. It fails until there is at least one Markdown doc to check. To pin an exact commit instead of a release tag, replace `#v2.2.0` (or whichever version) in the workflow's `npx` line with the commit SHA.

## Work on RepoDocs AI Itself

Clone the repository instead:

```bash
git clone https://github.com/SulagnaSasmal/repodocs-ai.git
cd repodocs-ai
npm install
npm test
npm run validate
```

Running the tests needs Node.js 22.12 or later. Inside the clone, `node bin/repodocs.mjs <command>` runs the same CLI.

The hosted control plane and other experimental parts are described in `experimental/README.md` in the repository.
