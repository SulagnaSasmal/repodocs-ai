# Contributing

Thank you for contributing to RepoDocs AI.

## What Contributions Are Useful

The highest-value contributions improve one of these areas:

- template clarity and completeness
- prompt quality and AI workflow guidance
- example documentation systems
- validation accuracy and developer trust
- installation flow, onboarding, and product positioning

## Before You Start

1. Read the top-level [README.md](README.md).
2. Review the relevant folder before making changes.
3. Prefer focused pull requests over broad repository-wide edits.

## Repository Conventions

- keep changes small and purpose-specific
- preserve existing naming and folder boundaries
- update examples or docs when behavior changes
- avoid unrelated refactors in the same change
- prefer Markdown assets that are easy to scan and validate

## Local Validation

Run this before opening a pull request:

```bash
npm install
npm run validate
npm test
```

`npm test` runs the unit tests. The control-plane tests need Redis; set `REPODOCS_TEST_REDIS_URL` (for example `redis://127.0.0.1:6379/15`), or they use a Redis running on this machine, and are skipped when there is none.

On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`. Run `npm.cmd ci` to restore the locked dependencies. The generated-workflow tests need Git Bash from Git for Windows; set `REPODOCS_TEST_BASH` to its `bash.exe` path for a custom installation. They do not use Windows' WSL launcher. CI also runs validation, tests and the packed-install check on Windows.

Two slower checks run in CI on every pull request, and you can run them locally:

- `npm run test:corpus` replays every break and legitimate edit from earlier release checks against the current validators (`tests/corpus/`). A case may get better, never worse. A change that fixes a gap a release check found should come with the case, so the gap stays fixed.
- `npm run check:package` packs the tarball, installs it into an empty project and runs `init`, `generate` and `validate` from there, which catches a file missing from `files` in `package.json` or a runtime dependency listed under `devDependencies`.

## Releases

Releases are cut by pushing a tag. The release workflow (`.github/workflows/release.yml`) publishes nothing unless the tag matches `package.json`, `package-lock.json`, `TEMPLATE_VERSION` and a dated `CHANGELOG.md` section, and the validation, tests, regression corpus and packed install pass on the tagged commit. It then creates the GitHub release with the CHANGELOG section as notes and the tarball attached.

1. On a branch, set the version: `npm version <x.y.z> --no-git-tag-version`, update `TEMPLATE_VERSION`, the install tags in `README.md`, `SECURITY.md` and `docs/installation.md`, and add the `## [x.y.z] - YYYY-MM-DD` section to `CHANGELOG.md`.
2. Check it locally: `npm run check:release -- vx.y.z`.
3. Merge the pull request, then tag the merge commit: `git tag vx.y.z && git push origin vx.y.z`.

If you change site pages or example systems, verify that the docs still read clearly for a first-time visitor.

## Pull Request Guidance

Include:

- what changed
- why it changed
- how you validated it
- any screenshots or rendered examples if you changed site pages

Good pull requests usually update the smallest set of files needed to solve a clear problem.

## Content Guidance

When editing templates, prompts, or examples:

- optimize for clarity over cleverness
- mark missing domain-specific details as `Needs SME input`
- do not invent API fields or product behavior
- keep examples realistic and internally consistent

## Questions and Proposals

If you want to propose larger structural changes, open an issue or a draft pull request first so the architecture direction stays coherent.
