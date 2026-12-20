# RepoDocs AI Roadmap

Updated 20 December 2026. Current release: [v2.1.0](https://github.com/SulagnaSasmal/repodocs-ai/releases/tag/v2.1.0).

## Current product

RepoDocs AI is a repo-native CLI for creating, generating and validating API documentation. The supported adopter path is `init` ? `generate` ? `validate`, with a generated GitHub Actions workflow. The CLI installs from GitHub; it is not published to the npm registry.

### Delivered in the core

- Markdown templates, structured AI prompt packs, metadata schemas, review checklists and complete example documentation.
- OpenAPI-to-Markdown generation with endpoint documentation, authentication, request and response examples, and explicit SME-review warnings.
- Five content checks: frontmatter, structure and quality, OpenAPI examples, API versions, and Markdown style.
- Schema compilation failures reported as unchecked errors; documented handling and warnings for contradictory specifications.
- An adopter suite using thirteen third-party fixture specs, plus a real-world gate using seven pinned public specs: Scalar Galaxy, Box, Twilio, OpenAI, Stripe, GitHub REST and Cloudflare.
- A regression corpus, packed-install checks, Linux CI on Node.js 22/24/26, and Windows validation, tests and packed-install checks.
- Tag-driven GitHub releases with version consistency, validation, tests, corpus, real-world and package gates.
- A Docusaurus documentation site published through GitHub Pages.

See [CHANGELOG.md](CHANGELOG.md) for release details and [README.md](README.md) for supported inputs and limitations. A passing check does not establish the truth of prose or replace SME approval.

## Next priorities

| Priority | Work | Completion evidence |
| --- | --- | --- |
| 1 | Keep the supported CLI reliable | Linux and Windows CI, corpus, real-world specs and packed installation pass on release candidates; new defects gain regression cases |
| 2 | Maintain dependencies and website compatibility | Reviewed dependency updates, a successful website build before merge, and a verified Pages deployment |
| 3 | Improve validation transparency | Unsupported schema features and normalization choices are visible; documented limits agree with observed behavior |
| 4 | Make adoption easier | A new user can install, generate, validate and configure CI by following the installation guide |
| 5 | Decide whether to publish to npm | Package contents and install checks pass, with ownership and release automation agreed before publication |

These are priorities, not promised delivery dates. Reliability and adoption evidence take precedence over expanding the hosted platform.

## Experimental capabilities

The following exist for evaluation and internal automation, but are outside the supported core's adopter coverage:

- Hosted control plane, Redis queue, dashboard, and Docker/cloud deployment manifests.
- Documentation agent with optional live model review.
- Analytics reports and knowledge-graph generation.
- Export files formatted for Confluence, Google Docs, Notion and print; these commands do not upload to those services.
- MkDocs, Docusaurus, GitBook and Next.js starter packs, plus GitLab and Bitbucket CI configurations.

See [experimental/README.md](experimental/README.md). Promotion into the supported product requires adopter tests, documented failure handling, deployment verification where applicable, and a defined maintenance commitment.

## Deferred product directions

| Direction | Still needed before a product commitment |
| --- | --- |
| AI execution | Evaluated multi-step generation/review, provider choice, reviewed GitHub write-back, and reliable run history |
| Enterprise control plane | External identity, tenant isolation, audit logging, operational controls, and deployment evidence |
| Documentation intelligence | Evaluated drift detection, coverage views, semantic search, graph queries and spec-diff changelogs |
| Commercial delivery | Validated buyer demand, distribution/support terms and a licensing decision; no paid tiers or license-key service are currently shipped |

## Historical planning documents

[Roadmap/spec summary](docs/roadmap-spec-summary.md) and [spec scorecard](docs/spec-scorecard.md) preserve the original v1.0 planning assessment. Their phase labels and completion scores are historical; this roadmap and the current README define the present supported scope.

## Feedback

Report defects or propose features through [GitHub issues](https://github.com/SulagnaSasmal/repodocs-ai/issues). See [CONTRIBUTING.md](CONTRIBUTING.md) for checks and release steps.
