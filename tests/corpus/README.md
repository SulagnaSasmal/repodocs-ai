# Regression corpus

Each fresh-agent release check writes hundreds of deliberate breaks and legitimate edits against a real spec. They are kept here as data so a gap that was closed stays closed.

A corpus folder holds:

- `baseline-<base>/`: the docs the cases start from (generated docs, hand-written docs and owners registry), frozen. The spec each base is checked against is a fixture, named in `tests/corpus.test.mjs`.
- `cases.json`: for each case, its id, kind (`break`, `legit` or `control`), category, description, the unified diff of every file it edits, and the verdict it got when frozen.

`tests/corpus.test.mjs` applies each case to a copy of its baseline, runs `repodocs-ai validate`, and fails if a case got worse: a caught break that now passes, or a legitimate edit that is now rejected or warned about. Cases that got better are listed in the test output.

| Corpus | Source | Cases |
| --- | --- | --- |
| `velo-v1.2.6` | The v1.2.6 release check: the Velo Payments API and the synthetic ledger spec | 572 (460 caught, 25 warn-only, 10 missed, 72 legitimate, 5 controls) |
| `acme-v2.0.0` | The v2.0.0 release check's cases on its hand-written Acme spec (mixed OAuth2, API key, Basic and Bearer auth), frozen after the 2.0.1 fixes | 73 (63 caught, 2 warn-only, 8 legitimate) |

The v2.0.0 release check also ran 332 cases on the Train Travel API. That spec is licensed CC BY-NC-SA, so neither it nor docs generated from it are kept here; `tests/fixtures/probes/rail-tickets.yaml` reproduces the patterns those cases found, and `tests/release-check-200.test.mjs` checks them.

To freeze a new release check, export its cases in this format, add the folder, and add an entry to the `corpora` list in the test.
