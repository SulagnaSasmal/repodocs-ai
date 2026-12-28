# Changelog

This changelog tracks product-facing changes to RepoDocs AI.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.1] - 2026-12-28

This release includes a security fix for generated docs. Upgrade if you generate docs from specs you did not write.

### Fixed

- **Spec text in generated docs:** code spans in descriptions are read with the Markdown parser, so text beside unpaired backticks is escaped like the rest.
- **Invalid character codes:** a numeric character code that is not a character no longer stops `generate` or `validate`.

## [2.1.0] - 2026-12-20

Two changes in approach. First, nothing passes unless it was checked: a schema the validator cannot compile is now an error that says so, where before the example under it passed unseen. Second, a real-world gate in CI generates docs from seven public API descriptions and requires every check to pass. Fixes from the v2.0.1 release check (521 cases on Galaxy, Box, Stripe and Cloudflare) are included, and the README now claims only what the tests prove.

### Added

- **Real-world gate:** `npm run test:real-world` and a CI job download Scalar Galaxy, Box, Twilio, OpenAI, Stripe, the GitHub REST API and Cloudflare, each pinned to a commit and checked against its SHA-256 (`tests/real-world/specs.json`), generate docs from each with the CLI, and require all five checks to pass within time and size limits.
- **Spec contradictions are settled and reported.** Where a spec's `allOf` parts disagree (a field with two types, a part that allows no other properties beside a part that adds some, `nullable` on one part, a field required by one part and readOnly in another), the generator and the validator read it the same way, as the author evidently meant, and `validate` lists each contradiction once as a warning.

### Changed

- **Fail closed:** an example under a schema that does not compile is reported ("could not be checked"), never passed. One spec loader (YAML core schema, the version kept as written, `$dynamicRef` bound) serves generate and validate.
- **Operation and path servers:** the example URL uses an operation's own `servers`, and the checks require it, in endpoint docs and guides (Box uploads go to `upload.box.com`).
- **Guides:** an endpoint written as code (`` `GET /folders/{id}` ``) must exist in the spec; `fetch(url, { method })` is checked by method; a folder of guides with no endpoint docs is checked and reported rather than skipped.
- **MD014** (dollar signs before commands) is off in the `.markdownlint.json` that `init` writes, since the OpenAPI check reads `$ curl` prompts.
- `--help` names the five checks.

### Fixed

- **Windows checks:** npm and the installed CLI run through their JavaScript entry points instead of shell shims; workflow tests use Git Bash, and skipped-check summaries handle drive letters. CI now checks Windows validation, tests and packed installation.
- Updated the development dependency lockfile to fix the low-severity minimatch advisory GHSA-3924-r96c-gp9w.
- **Generated docs on real specs:**
  - Enums from `allOf` parts intersect; a later part's keywords layer on an earlier part's; examples beside a `oneOf` take the option's narrower enum or pattern.
  - Examples respect `maxProperties`, `minProperties` and `not: { required }` pairs, and request examples carry their required fields.
  - A blank `summary` falls back to the operationId, so no title is empty.
  - A query string in a path key (`/responses/{id}?beta=true`) is a fixed query parameter.
  - Header arrays are written `a,b,c`, OpenAPI's simple style, not as JSON.
  - Request Body tables list fields of arrays merged through `allOf`, check the content type they document, and keep the outer option's label in nested choices.
  - An empty security requirement (`{}`) means no or optional authentication.
  - A non-JSON response with no example is described in prose, not invented as JSON.
  - Empty enum values show as `""`; code spans are never backslash-escaped; template tags in spec prose (`{{waitTime}}`) are shown as code; spec headings never skip a level; tab-indented sub-lists stay nested.
- **Request examples:** every curl in the Request Example has its JSON body checked; `time`, `sudo` and `VAR=value` prefixes no longer hide a curl; a dash pasted for a hyphen (`–X`) is caught; `-d @payload.json` is a warning, not an error; `-F` for a body that is not multipart is an error; a form value is checked against the single-value options of an `anyOf`; OpenAPI 3.1 type lists (`["integer", "null"]`) are read in query checks.
- **Clearer messages for choices:** the option a value's tag (`action`, `type`) names is the one reported; a wrong tag lists every allowed value; a value that mixes fields of two options says so.
- **Response example headings:** the comparison also runs under `## Response JSON`, `## Example response` and similar headings, instead of switching off.
- **Markdown:** four-space-indented backticks are an indented code block, not a nested fence; an MkDocs admonition gets a note explaining the MD046 failure; a `.markdownlint.json` that starts with a byte-order mark fails the style check, as it fails markdownlint-cli.
- **An unreadable spec** fails the OpenAPI check with its parse error instead of a stack trace.

## [2.0.1] - 2026-12-05

Fixes from the v2.0.0 release check, which ran 425 cases on five specs (Ory Kratos, Ory Hydra, GitHub REST with 1,288 operations, the Train Travel API and a hand-written Acme spec). Fresh docs generated from all of them now pass every check, including the markdownlint step of the CI workflow `init` writes.

### Changed

- **validate runs a fifth check, Markdown style:** the rules of the nearest `.markdownlint.json` above the docs, with markdownlint 0.42 (the version markdownlint-cli 0.50.1 uses), so a doc that passes `validate` also passes the CI lint step. Before, docs could pass `validate` and still fail that step. With no config above the docs, the check warns that style was not checked.
- **generate writes lint-clean docs:** spec descriptions copied into the docs are brought in line with the docs repository's `.markdownlint.json` (or the one `init` writes) as each doc is written. markdownlint's own fixes apply, an emphasis-only paragraph loses its emphasis, and two blockquotes in a row are kept apart.
- **Unsafe HTML:** a `data:` URL in an image or media source is inline media and allowed; it is still an error in a link, frame, object or form. Words such as "javascript: links" in a frontmatter sentence are text; a script URL as a whole frontmatter value, or as a Markdown link target inside one, is an error.
- **Section headings** are matched as plain text in any case, so `## Request example` and `## **Request Example**` name the section.
- **api_version** accepts a leading `v` (`v2.4.0` for `2.4.0`).

### Fixed

- **allOf responses:** an undefined or misspelt field in a response whose schema is an `allOf` is reported, as it already was in requests and plain objects. A composition is closed once, at its root, with every property its parts declare. A base plus `oneOf` variants (`allOf: [Base, oneOf: [A, B]]`) no longer rejects the base fields, and the generator keeps the variant fields.
- **curl request bodies** are read from the words a shell passes to curl, not from a line pattern. `--json`, `--data-binary`, double quotes, `$'...'`, a here-document, an option after the body, and `| jq` or `&&` after the command all work, and a wrong body is reported by field instead of "no JSON request example was found". A JSON body of `null` is a body.
- **New curl errors:** no readable URL, typographic quotes, a no-break or zero-width space outside quotes, a backslash followed by a space at the end of a line, an `Authorization` scheme with no credential, empty `-u` credentials, two data options (curl joins them with `&`), two `Authorization` headers, and `-I` with another method. `-H"..."` with no space, `--oauth2-bearer` and `--url-query` are read.
- **Windows line endings:** files are read through one reader that drops a UTF-8 byte order mark and turns CRLF into LF, so a checkout with `core.autocrlf=true` validates like any other.
- **Generated docs on real specs:**
  - An empty `info.version` gives `api_version: "unversioned"`, with a warning, instead of docs that all fail.
  - A parameter takes a same-named request or response field as its example only when the value fits the parameter's schema, so no `[object Object]` appears in a URL.
  - A path value with an encoded slash (`{ref}` = `heads%2Fwinter`) matches its route.
  - A nullable field whose enum leaves out `null` accepts `null`.
  - A header parameter named `Cookie` defines the cookies sent with it.
  - "One of" counts as a list of allowed values only when it is a label, not mid-sentence.
  - Errors in a `oneOf`/`anyOf` name the option the example fits best.
  - Auth prose for a requirement with two schemes beside another requirement is numbered: "(1) both A and B; (2) C".
- **More unsafe HTML found:** attributes added through MkDocs attr_list (`{: onclick="..." }`), MDX `import` and `export` lines and `{expressions}` that call code, and CSS that loads a URL through an escape (`u\72l(`) or `image-set()`.
- **A Response Example written as `<pre><code>`** is an error, since it is not compared with the spec.
- **An Endpoint URL written with the server in front** (`https://api.example.com/v1/bookings`) is read as its route.
- **Filler example values** (`"string"`, `"foo"`, `"bar"`, `"baz"`, `"qux"`) are warned about, like `"value"`.
- **OpenAPI 3.2** specs are read with the 3.1 schema rules; before, they fell back to the 3.0 rules. The README now says 3.2 is read.
- `init` points to `schema/owners-registry.md`, not `owners.json`, and the README's version badge follows the latest release.

### Added

- A second regression corpus, `acme-v2.0.0`: the release check's 73 cases on its Acme spec, replayed in CI.
- `tests/release-check-200.test.mjs`, with an original probe spec (`tests/fixtures/probes/rail-tickets.yaml`) that reproduces the patterns the Train Travel cases found. That spec is licensed CC BY-NC-SA, so it is not kept in the repository.
- Ory Kratos and Ory Hydra (Apache 2.0) join the adopter tests, which now generate and validate docs from thirteen third-party specs, and a small spec with the GitHub REST patterns the release check found joins the release-check tests.
- A request body read from a real local file (`-d @/etc/passwd`) is an error, as an uploaded file already was; a placeholder such as `@<file>` gets a warning that the body was not compared.

## [2.0.0] - 2026-11-29

Every release check from 1.1.0 to 1.2.7 found new gaps, and most of them traced back to the same cause: the checks read schemas, Markdown, HTML and shell commands with hand-written rules, so each new trick needed a new rule. 2.0.0 replaces those rules with the standard parsers and validators a docs site, a browser and a shell actually use, keeps every case the release checks wrote as a regression corpus that CI replays, and moves releases to a tag-driven workflow that verifies before it publishes.

### Breaking

- **Node.js 22.12 or later.** Node.js 20 reached end of life on 30 April 2026, and the test and lint tools already required 22. CI runs on Node.js 22, 24 and 26.
- **The control plane has no keyless mode.** It refuses to start until `REPODOCS_CONTROL_PLANE_BOOTSTRAP_KEY` is set or Redis already holds users. In 1.2.7 a server with no key answered requests from the same machine; a reverse proxy, a container port mapping or a DNS-rebinding page can each make a remote caller look local, so the address a request comes from is no longer treated as a credential. To migrate a local setup, set the key (`openssl rand -hex 24`) and send it as `X-API-Key` or `Authorization: Bearer`.
- **Unsafe-HTML messages name what was found.** They read like `<object>`, `an inline event handler (onerror on <img>)` or `a javascript: Markdown link` instead of the fixed groups `<object> or <embed>` and `an inline event handler (on...=)`. Scripts that match the old wording need updating.
- **A curl URL with an unquoted `&` now fails validation.** A shell runs the command in the background at the `&` and sends nothing after it, so the example never worked as pasted; 1.2.7 read the URL whole and passed it. Quote the URL.

### Changed

- **Example values are checked with Ajv,** the JSON Schema validator: draft-04 rules for OpenAPI 3.0 (`nullable`, boolean `exclusiveMinimum`) and 2020-12 for 3.1, with RFC 3339 formats from ajv-formats. readOnly and writeOnly apply by direction, `allOf` parts merge, and objects with declared properties reject fields the schema does not define. Messages still name the field and the rule it breaks.
- **Markdown is read from a CommonMark and GFM syntax tree** (micromark and mdast) instead of line patterns: headings, sections, code blocks, tables, inline code, links and raw HTML come from the tree a docs site builds. Each doc is parsed once.
- **Unsafe HTML is found by tokenizing, then comparing with an allowlist.** Every start tag in the prose is read by parse5's tokenizer, which implements the browser's algorithm, so entities, tabs inside `java\tscript:`, unquoted values and `/` between attributes resolve the way a browser resolves them. Tags are checked wherever a browser would put them: a `<body onload>` in the middle of a page is caught, since a browser copies its attributes onto the page's own `<body>`. The allowlist starts from GitHub's sanitizer schema and adds the formatting elements docs sites use (`<figure>`, `<mark>`, `<small>`, `<abbr>`, `<video>` and others). A standard element outside it, any SVG or MathML, an event handler, `srcdoc`, `http-equiv`, a style that loads a URL, or a `javascript:`, `vbscript:` or `data:` URL in any URL attribute, link, image or definition is an error that names the element, attribute or link. Custom and misspelt tag names (`<T>`, `List<String>`) are not reported as unsafe. Split tags such as `<scr<script>ipt>`, and handler-like text a browser would not read as one (`<img/src=x/onerror=...>`), stay errors, since sanitizers, exporters and older engines can read them differently.
- **curl commands are split into words by a shell tokenizer** (shell-quote) instead of a regular expression: quotes, escapes and joined pieces are handled, and a command ends where the shell ends it, at a pipe, `;`, `&&`, an unquoted `&`, a redirect or a comment. A command cut short by an unquoted `&` is reported with the word it was cut before.

### Added

- **Regression corpus** (`tests/corpus/`): the 572 breaks, legitimate edits and controls from the v1.2.6 release check, frozen with the verdict each got. CI replays them on every pull request; a case may get better, never worse. `npm run test:corpus` runs it locally.
- **Packed-install check** (`npm run check:package`): packs the tarball, installs it into an empty project and runs `init`, `generate` and `validate` from there, so a file missing from `files` or a runtime dependency listed under `devDependencies` fails in CI.
- **Tag-driven releases** (`.github/workflows/release.yml`): pushing `vX.Y.Z` runs validation, the tests, the corpus and the packed-install check on the tagged commit, refuses a tag that does not match `package.json`, `package-lock.json`, `TEMPLATE_VERSION` and a dated CHANGELOG section (`npm run check:release`), and then creates the GitHub release with this section as notes and the tarball attached. CONTRIBUTING.md describes the steps.
- **CI matrix:** the tests and validation run on Node.js 22, 24 and 26; the corpus and the packed-install check run as their own jobs.

## [1.2.7] - 2026-11-28

Fixes from the v1.2.6 fresh-agent release check, which used the Velo Payments API (OpenAPI 3.0.2, 100 operations) and a small synthetic spec for the features Velo lacks, with 496 deliberate breaks and 72 legitimate edits. v1.2.6 failed the run on 365 breaks, warned on 24, missed 107 and rejected 4 legitimate edits; its generated docs failed `validate` (67 errors) and the CI lint step (34 errors) on Velo as generated. On v1.2.7 the generated docs pass both, and against a baseline generated by v1.2.7 the same run fails on 460 breaks, warns on 25, misses 10 (unverifiable, by design, or no longer possible) and accepts all 72 legitimate edits. See `.github/release-checks/2026-11-28-v1.2.6.md`.

### Security

- Control plane: changes to users and keys go through a lock in Redis. Under concurrent requests, a revoked key could come back to life and users created at the same moment could be lost; neither can happen now, across instances too. Key use is recorded apart from the user list.
- Control plane: once any user exists, a key is always required. Revoking or disabling every key no longer reopens the no-key mode, and the last working admin key cannot be revoked.
- Control plane: it refuses to start with `REPODOCS_TRUST_PROXY=1` and no key, since a proxy on the same machine looks local. `Via`, `X-Forwarded-Host` and `X-Forwarded-Proto` also mark a request as proxied. SECURITY.md no longer claims every proxied request is detected.
- Control plane: a valid key keeps working during a failed-attempt lockout; wrong keys sent to `/auth/status` count toward it; an operator with no `service_scope` can run no jobs; user names are unique regardless of case; each user can have at most 5 jobs waiting; 401 responses carry the security headers; the bootstrap key's hint is not stored. Bootstrap keys built from words, repeats or runs (`repodocs-ai-control-plane-key`, `Summer2026!Summer2026!xy`, `aaaaaaaaaabbbbbbbbbb...`) are refused.
- Generator: it never writes through a symbolic link in the output folder; refuses specs over 50 MB or that expand to more than 5 million values (a YAML alias bomb); strips HTML and script URLs from frontmatter values; and quotes `!` in form-encoded fields too.
- Validators and generator: code fences and HTML tags are matched in time proportional to the text, so a long run of backticks or unclosed tags can no longer stall them (50,000 backticks took 4.6 s; now 0.7 s). Operations are looked up by index, so a 20,000-operation spec generates in 5 s (was 78 s) and validates in 33 s (was over 120 s).
- Quality check: `<scr<script>ipt>`, `srcset` script URLs, `<applet>`, `<portal>`, `<frame>`, HTML or script URLs in the frontmatter, and block elements left open are errors.

### Added

- The generator and the OpenAPI check share one module of example rules (`scripts/lib/schema-values.mjs`), so a generated example never fails the check.
- Spec examples that break their own schema are corrected, and the doc lists each change: readOnly fields leave requests, writeOnly fields leave responses, exact conversions (`"12"` to `12`, `12` to `"12"`, a date-time where a date is expected) are made, values of the wrong type, too long, outside an enum or pattern, or `null` are replaced, and missing required fields are added at any depth. Built values meet `maxLength`, `pattern` (sampled from the regular expression), `multipleOf` and `minItems`.
- Generator: cookie parameters (a section and `--cookie`), non-JSON responses as text with an `Accept` header, alternate request and response content types, response headers such as `Link`, callbacks, allowed values of array items, `Pattern` notes, body rows six levels deep, every security scheme in the overview with the operations that need none, and separate files for routes that would share a name.
- Generator: spec HTML formatting (`<p>`, `<b>`, `<i>`, `<code>`, `<a href>`, lists) becomes Markdown, and spec Markdown is tidied to pass markdownlint: one list marker and one emphasis style, blank lines around headings, fences and lists, no trailing spaces, unclosed fences closed, in-page anchor links reduced to their text, and summaries without a trailing full stop.
- OpenAPI check: `null` where the spec does not allow it; RFC 3339 dates and date-times; patterns; readOnly and writeOnly at every depth and in every `oneOf` option; the body's top-level type; path, header and cookie values; unknown, invalid and missing cookies; form-encoded fields; OAuth scopes in the authentication section; a lowercase method; the wrong word or an empty value in `Authorization`; missing rows for required nested body fields; length notes; a `oneOf` field typed as a single type; an error status shown as the success example; a JSON body for a response that has none or is not JSON; success codes in Error Codes; every server named in the overview; renamed sections; every curl in the Request Example, and curls elsewhere in the doc.
- OpenAPI check, guides: each curl is checked against the operation it calls (query parameters, credentials, JSON body), `$BASE_URL` calls included; `wget`, `fetch`, Python `requests` and inline-code calls must use a defined path and method; an endpoint named in prose that the spec does not have is a warning.
- Warnings: a missing Summary, Request Example, Response Example or Error Codes section, or overview Base URL; a parameter row that does not list its allowed values; a Markdown image from another site; a `<name>` placeholder in the request URL.
- Quality check: `T.B.D.`, "to be determined", "description goes here", "fill me in", `?? … ??` and a line that says only "Coming soon" are placeholders.
- The Velo Payments API as an eleventh third-party fixture, the synthetic ledger spec as a probe fixture, a markdownlint run over the generated docs of every fixture, and probe tests for every finding.

### Changed

- `TBD` counts as a placeholder only in prose, so a code span such as `` `TBD` `` (an enum value, say) passes.
- A shell prompt or comment lines before a curl no longer hide it; `curl -G` data is read as the query; a JSON body printed over several lines is read whole; tables without outer pipes are read; "One of: `a`, `b`" counts as a list of allowed values; OAuth scopes written in prose are read.
- The overview check accepts any scheme an operation uses, such as HTTP Basic on a token endpoint, and lists of operations that need no authentication.
- A note copied from a parameter's own description is not compared as a constraint note.
- A doc with more than one curl in its Request Example no longer gets a warning: every curl is checked.
- Each problem is reported once.

## [1.2.6] - 2026-11-28

Fixes from the v1.2.5 fresh-agent release check, which used the Discourse API (OpenAPI 3.1, 84 operations), 228 deliberate breaks and 40 legitimate edits. v1.2.5 failed the run on 167 breaks and rejected 3 legitimate edits. v1.2.6 fails it on 197, warns on 19 more, and rejects 1 legitimate edit, by design: a `stable` doc with no `reviewed_by`. See `.github/release-checks/2026-11-28-v1.2.5.md`.

### Security

- A multipart example that uploads a real local file, such as `-F "file=@/etc/passwd"`, fails the OpenAPI check. Generated multipart text fields use `--form-string`, so a value starting with `@` or `<` is sent as text, never read from disk.
- `!` in generated curl examples is quoted, so shell history expansion cannot change a value.
- The quality check catches script links split by a newline inside a quoted attribute, in `formaction`, `xlink:href`, `poster` and other attributes, and as autolinks; event handlers after `/` or a quote; and `style` attributes that load a URL. Images from another site are a warning.
- Control plane: bootstrap keys that run along the keyboard, the alphabet or the digits are refused.
- The CI workflow that `init` writes now lints the Markdown with a pinned `markdownlint-cli`.

### Added

- OpenAPI 3.1 support in the generator: `examples`, `const`, type arrays such as `[string, "null"]`, and more formats (`time`, `uri-reference`, `hostname`, `ipv4`, `ipv6`, `byte`). Example numbers respect minimum and maximum, and strings meet `minLength`.
- Multipart request bodies: file fields get `-F "name=@<file>"`, other fields `--form-string`, and the OpenAPI check reads each field's name, type, allowed values and whether it is required.
- An operation with no 2xx response says so instead of showing an invented example. Other servers are listed under the base URL. With no security scheme, credential-like header parameters such as `Api-Key` are pointed out for SME review.
- OpenAPI check errors: a second Endpoint, Request Example, Response Example, Request Body or Error Codes section; a wrong value in any JSON block of the Response Example or in a `~~~` fence; an indented code block in place of a fenced one; Endpoint URL placeholders that do not match the spec's path parameter names; `-XPOST`-style methods; a request body on an operation that takes none; Required values other than yes or no; declared fields inside objects that also allow other keys; and curl calls in guides and overview pages to a path or method the spec does not define.
- Quality check errors: a heading with no space after `#`, a heading indented into a code block, a table separator with the wrong number of cells, an unclosed HTML comment, `TBD` in any case, and `<your-…>` placeholders in prose.
- Warnings: a Response Example with no `Status:` line, a Request Example with no curl or with more than one, an auth header the spec uses on other operations but not this one, a page with no `#` title, and a Swagger 2.0 file in the specs folder, which is now reported instead of skipped without a word.
- The Discourse API as a tenth third-party fixture, and probe tests for every new check.

### Changed

- The Required column accepts `required`, `true` and `mandatory` as yes, and `optional` and `false` as no.
- `<insert …>` and `{{…}}` count as placeholders only in prose, so a Handlebars or template example inside a code block passes.
- The suspicious-status heuristic no longer runs on docs that are compared with a spec, where the spec decides the status.
- A hand-written endpoint doc that leaves out optional request fields gets a warning instead of an error; a missing required field is still an error.
- A spec that cannot be parsed gives one line naming the file and the YAML or JSON error, not a stack trace.
- A parameter with no description says `Needs SME input` instead of repeating where it is sent.

## [1.2.5] — 2026-11-28

Fixes from the v1.2.4 fresh-agent release check, which used the Apideck CRM API, 175 deliberate breaks and 29 legitimate edits. v1.2.4 failed the run on 134 breaks; v1.2.5 fails it on 158 and warns on 12 more. See `.github/release-checks/2026-11-28-v1.2.4.md`.

### Security

- Curl examples are safe to paste into a shell whatever the spec contains: URLs percent-encoded, header names reduced to valid characters, values escaped.
- `javascript:`, `vbscript:` and `data:` links are removed or flagged in every form: reference-style, entity-encoded, whitespace-split, nested parentheses.
- Control plane: cross-origin requests that change something get 403 and non-JSON bodies 415, so a web page cannot create users or queue jobs; with no key, Host names other than localhost get 421, which stops DNS rebinding. Guessable bootstrap keys are refused.
- The quality check fails `<object>`, `<embed>`, `<form>`, `<style>` and `<meta http-equiv>` in docs.

### Added

- The OpenAPI check reads the request example's method, headers, credentials, Content-Type, query value types and ranges, deepObject keys and path placeholders.
- Example values are checked against minimum, maximum, length and format; required request fields at every depth; all the types of an `anyOf` or `oneOf`; Deprecated notes; header names in the authentication prose.
- Errors for two docs in one folder for the same operation, an unclosed code fence, broken table rows, a missing table separator, a second H1, `[PLACEHOLDER]` and `todo:`.
- Warnings for optional parameters and error codes a doc leaves out, required response fields an example leaves out, unexpected table headers, operations with no doc, and owners that could not be checked.
- The Apideck CRM API as a ninth third-party fixture, a shell-injection fixture, and probe tests for every new check.

### Changed

- deepObject query parameters get one table row per key and are sent as `name[key]=value`.
- Optional parameters with no example are left out of the curl instead of shown as `{name}`.
- An API key sent in `Authorization` gets the prefix the spec describes, such as `Bearer`.
- Notes for `Nullable`, `Minimum length` and `Maximum length`; `anyOf` reads "any of"; a note the description already states is not repeated.
- The overview lists keys that must be sent together; endpoint docs show a one-line summary of each scheme.
- Missing sections other than Response, and pages with no `##` headings, are warnings.
- The validator prefers the spec in the doc's own folder, or the one whose server the example calls.

### Fixed

- `[object Object]` in the curl of list endpoints with object query parameters.
- The bundled payments example failed against its own spec.
- The response example was read from the error body when its fence lost its language.
- Overview headings skipped levels; `<br />` and HTML comments showed as text; generated docs failed the markdownlint config `init` ships.
- Pipes in parameter names, backticks in enum values, newlines in summaries and ```` ``` ```` inside JSON broke the Markdown.
- Non-JSON request bodies were written as `--data-binary @<file>`, which a shell reads as a redirect.

## [1.2.4] — 2026-11-28

Closes the items the 1.2.3 security audit left open. See `.github/release-checks/2026-11-28-security-audit.md`.

### Security

- Control plane operators see only the runs they started and the artifacts of jobs their scope allows; admins see everything.
- Rate limits are counted in Redis and shared by every instance. `REPODOCS_TRUST_PROXY=1` applies them per client behind a proxy. Requests that arrive through a proxy are never treated as local, so a proxy on the same machine cannot reopen a server that has no key.
- Every GitHub Action is pinned to a commit SHA, in this repository and in the workflow `init` writes, which also gets a read-only token.
- The docs website sets a Content-Security-Policy and referrer policy in each page, with per-page script hashes.
- KaTeX override clears the last `npm audit` advisory.

### Changed

- `@anthropic-ai/sdk` 1.14, `redis` 6 and `js-yaml` 5. The agent's default model is `claude-opus-5-5`; set `REPODOCS_AI_MODEL` to use another.
- `archive/` is removed. Nothing used it; Git history keeps it.

### Fixed

- A job taken off the queue while a server was shutting down was lost. It is now put back for another worker.
- The control-plane dashboard failed for operators because it always asked for the admin-only user list.
- The quality check's summary line now names the unsafe-HTML check.

## [1.2.3] — 2026-11-28

Fixes from the v1.2.2 fresh-agent release check, which used the Adyen Checkout API and 101 deliberate breaks. v1.2.2 failed the run on 59 of them; v1.2.3 fails it on 96. See `.github/release-checks/2026-11-28-v1.2.2.md`.

### Added

- The OpenAPI check compares the JSON type of every example value with the schema, in request, response and error examples.
- `Default:`, `Format:`, `Minimum:` and `Maximum:` notes in Request Body rows and parameter tables are compared with the schema, as are plain allowed-value lists written by hand.
- The request example's credentials (`-u`, `Authorization: Bearer`) and `Content-Type` header are compared with the spec, and so is a Request Body that says the body is required or optional.
- `TODO`, `TBD`, `FIXME`, `<insert …>`, `{{…}}` and lorem ipsum fail the quality check.
- `last_reviewed` must be a date that exists on the calendar and is not in the future.
- A warning when a hand-written doc that follows a template drops some of its sections, and when the request URL still has a `{name}` placeholder.
- The validate summary gives the reason for each skipped check.
- The Adyen Checkout API as a third-party fixture, with probe tests for every new check.

### Changed

- The "POST returning 200" heuristic applies to hand-written docs only.
- Path and query parameters with no example appear as `{name}` in the curl URL instead of `value`.
- The generator writes allowed values in backticks, so prose in a spec's description is never read as an enum.
- When a spec's own example gives a number as a string, the generator shows the number and says so.
- The OpenAPI and version checks in `npm run validate` cover every example folder that `init --with-examples` copies.

### Security

From a security audit on 2026-11-28. See `.github/release-checks/2026-11-28-security-audit.md`.

- Generated docs escape HTML from the spec outside code and drop `javascript:` links, so a spec cannot put script on a docs site. The quality check fails hand-written docs with `<script>`, `<iframe>`, inline event handlers or script links. This also makes types such as `array<string>` show on the page.
- Control plane: with no key configured, only requests from the same machine are accepted, where anyone on the network could previously create an admin. Bootstrap keys under 24 characters and placeholders such as `replace-me` stop the server from starting.
- Control plane: dashboard output is escaped and runs under a nonce-based Content-Security-Policy; the API key is kept for the browser tab only. Security headers and `Cache-Control: no-store` on every response.
- Control plane: request bodies are limited to 64 KB; requests are limited per address, with a one-minute lockout after 10 wrong keys; malformed JSON gets 400 and server errors no longer return internal details.
- Control plane: `service_scope` matches job names exactly, where `a` used to allow `analytics`, `agent` and `automation`. The last active admin cannot be demoted or disabled. Keys are compared in constant time. `/health` no longer shows run details, user names, paths or the Redis URL, and the Redis password no longer appears in the log.
- Control plane: the job worker has its own Redis connection, so requests no longer wait up to a second behind it each, and a Redis outage is logged instead of crashing the server.
- Docker: the container runs as the `node` user; the compose stack requires `REDIS_PASSWORD` and a bootstrap key, keeps Redis off the host, and publishes the control plane on 127.0.0.1 only.
- `.env` files, keys and `.npmrc` are ignored by Git and Docker.
- Every workflow's token is read-only, and workflow inputs reach scripts through the environment instead of the script text.
- Website: 49 dependency advisories (18 critical) resolved with `npm audit fix` and overrides for packages Docusaurus pins; Dependabot now watches the website.

### Fixed

- The bundled examples failed the OpenAPI check after `init --with-examples`, and their owners were missing from the owners registry.
- Parameter names written in backticks in hand-written tables were not recognised.
- A `##### Authentication` heading copied from a spec description hid the overview's Authentication section from the check; the generator now demotes such headings.
- Newlines and pipes in spec descriptions broke table rows; keywords next to `$ref` were ignored; deprecated parameters and fields were not marked; `last_reviewed` used the UTC date rather than the local one.
- Validators write their report in one call and set the exit code, so no lines are lost when output goes to a pipe.

## [1.2.2] — 2026-11-28

Fixes from the v1.2.1 fresh-agent release check, which used the Vonage Conversation API and 37 deliberate breaks. See `.github/release-checks/2026-11-28-v1.2.1.md`.

### Added

- The OpenAPI check now covers JSON examples at every depth (unknown fields, enum values, every `oneOf` shape), Request Body table rows (field exists, type, allowed values), the authentication section, the server URL, and the success status.
- Leftover template instructions and template descriptions fail the quality check.
- `last_reviewed` must be a real `YYYY-MM-DD` date.
- Owners missing from the docs repository's `schema/owners-registry.md` produce a warning.
- `validate --strict` fails the run when a check is skipped.
- Nested `oneOf` fields list each shape's fields with their option number.
- Response examples show the success status. Parameter and field defaults are listed.
- `help` lists every option.
- The Vonage Conversation API as an eighth third-party fixture, with probe tests for every break the release check tried.

### Changed

- The OpenAPI and version checks report SKIP, not PASS, when there are no docs to compare.
- When a spec's own example shows fields its schema does not define, the generator leaves them out and says which.

### Fixed

- Request bodies defined under `components/requestBodies` were documented as "Not applicable", so generated docs failed validation.
- Date examples changed with the machine's time zone.
- Deprecated operations got an invented "deprecated as of" version.

## [1.2.1] — 2026-11-27

Fixes from the v1.2.0 fresh-agent release check, which used the Ably Platform API. See `.github/release-checks/2026-11-27-v1.2.0.md`.

### Added

- `generate --owner <team>` sets the frontmatter owner. Without it the owner is `unassigned`, which the quality check flags.
- The OpenAPI check flags undefined query parameters, query values outside their allowed values, status codes the spec does not define, wrong Required flags in parameter and request body tables, readOnly fields sent in requests, and writeOnly fields shown in responses.
- `init` creates `openapi/`, `generated/` and `docs/`.
- The Ably Platform API as a seventh third-party test fixture, and probe tests that break generated docs on purpose and confirm each break is caught.

### Changed

- `oneOf` and `anyOf` request bodies are documented as numbered options, each with its own field table.
- Request field tables leave out readOnly fields, list allowed values for enums, and include nested fields as `parent.child`, two levels deep.
- Error Codes use the spec's descriptions, including shared `$ref` responses, and show an example error body.
- Authentication text includes each security scheme's description.
- The bootstrapped CI workflow fails when there are no Markdown docs to check, instead of passing.
- `docs/installation.md` is rewritten around the `repodocs-ai` command.

### Fixed

- Freshly generated docs failed the OpenAPI check when a request body used `oneOf`.
- Parameter tables in generated docs were never compared with the spec.
- Empty required frontmatter fields, such as `owner: ""`, passed validation.
- When a spec's own request example leaves out required fields, the generator adds them from the schema and says so.
- Overview titles repeated "API".

## [1.2.0] — 2026-11-27

### Added

- The `repodocs-ai` command: `init`, `generate` and `validate`, with paths resolved from the current directory. Install it with `npm install -g github:SulagnaSasmal/repodocs-ai#v1.2.0`, or run it with `npx`.
- CLI tests, including one that installs the packed package in a new project and runs the full path.
- Adopter path tests that bootstrap a docs repo, generate docs, run `validate:docs` and the bootstrapped CI step, and check the output against the spec, using five third-party OpenAPI specs from the OpenAPI Initiative.
- Consistency tests: every `npm run` command in the README and CI workflows exists, every npm script points at a file that exists, and every repository path the README mentions exists.
- A release check procedure with a fresh-agent README test, in `.github/release-checks/`.

### Changed

- Replaced 81 file-exists tests with the consistency tests above.
- Bootstrapped docs repositories run validation in CI with `npx` and the same RepoDocs AI version that created them, instead of checking out this repository.
- `generate` and `init` resolve paths from the current directory instead of the RepoDocs AI folder.
- The package is no longer private and installs only `js-yaml` at runtime. The Anthropic SDK and Redis, used only by experimental scripts, are now development dependencies.

### Fixed

- Server variables in the server URL were left unresolved in generated URLs.
- Form-encoded and multipart request bodies were reported as "Not applicable". They are now documented, with matching curl examples.
- Named response examples and examples on non-JSON media types were ignored.

## [1.1.0] — 2026-11-27

This release makes validation work on your own docs and makes the README match what the tool does. The issues were found by following the README as a first-time user and as a fresh AI agent, using the public Swagger Petstore spec.

### Added

- `npm run validate:docs -- <docs> --specs <specs>` runs the frontmatter, structure and quality, OpenAPI example and API version checks on your docs, and reports PASS, WARN, FAIL or SKIP for each.
- Bootstrapped docs repositories get a CI workflow (`.github/workflows/docs-validate.yml`) that runs those checks on every pull request.
- Generated docs document header parameters, including `Idempotency-Key` in the payments example.
- The quality check warns about placeholder example values left by the generator.
- Dependabot updates for npm and GitHub Actions.
- A "What It Does Not Do" section in the README.

### Changed

- Every check names the folder it checked. Spec checks without `--specs` report SKIP, never PASS.
- The quality check lists what it checks instead of reporting "MERGE-SAFE and PUBLICATION-READY".
- The OpenAPI and version checks count only the docs they actually compared.
- Curl examples include credentials only when the spec defines security, using the scheme's real header.
- Endpoint titles fall back to `operationId`; the overview uses the spec's `info.title`.
- The bootstrapped CODEOWNERS contains commented example rules instead of this repository's owner.
- README claims now match the code: exports write files and upload nothing, generated docs are drafts for SME review, and the control plane, deployment manifests and site starters are marked experimental.
- `js-yaml` moved to runtime dependencies. Upgraded `vitest` to 5 and `markdownlint-cli` to 0.50; the test suite now needs Node.js 22 or later.
- Experimental parts moved to `experimental/`: control plane deployment files, site starters, and GitLab and Bitbucket CI. See `experimental/README.md`.
- Moved the old static site, demo video assets, pricing notes and internal planning docs to `archive/`, out of the published site.

### Fixed

- `validate:quality` ignored the folder passed to it and validated this repository's examples instead.
- The OpenAPI check skipped request and response schemas defined through `$ref`.
- `allOf` schemas lost properties and required fields in generated examples.
- A 204 response got an invented response body.
- A missing spec file printed a stack trace, and Authorization headers could appear twice in curl examples.
- 16 of 20 reported dependency vulnerabilities, including both critical ones. 4 low-severity advisories remain in a markdownlint dependency.

## [1.0.0] — 2026-03-13

First stable release of RepoDocs AI.

### Added

- Complete API documentation template pack (`templates/api/`)
- Product, feature, operations, and architecture template packs
- AI prompt packs for generation and review (`prompts/`)
- Payments API example system with 9 documents + OpenAPI spec (`examples/payments-api/`)
- Complete cross-type example system (`examples/complete-system/`)
- Six validation scripts: frontmatter, structure, quality, OpenAPI examples, version compatibility, and doc quality
- Six GitHub Actions workflows: PR validation, Pages deployment, OpenAPI regeneration, export, automation assets
- Static documentation site (`site/`) deployed via GitHub Pages
- Hosted control plane with Redis-backed queue, bearer token auth, and container deployment manifests
- Platform starters for MkDocs, Docusaurus, GitBook, and Next.js
- CI configuration for GitLab and Bitbucket
- Export pipelines for Confluence, Google Docs, Notion, and PDF
- Knowledge graph build script and entity model
- Analytics report generation
- Documentation agent orchestration script
- SECURITY.md with vulnerability disclosure policy
- ROADMAP.md at repository root
- Vitest test suite for validation scripts and prompt library
- docs/archive/ preserving original v1 product specification documents
- spec-summary.html enforced in repository structure validation

### Improved

- README first-impression flow follows Problem → Solution → Example → Quick Start
- OpenAPI example validation matches example-local specs across route-parameter naming differences
- Payments API trust-proof example added authentication, errors, idempotency, and webhook docs
- AI agent documentation: reframed from "AI-native" to "AI-prompt-powered" to accurately reflect current capabilities
- Control plane hardened with job timeouts, retry logic, and structured JSON logging

### Foundation (Pre-Release Work)

- Phase 1: product specification, repository structure, metadata schema, validation and review guardrails
- Phase 2: template packs, prompt packs, example documentation
- Phase 3: automation scripts, CI workflows, static site, GitHub Pages deployment
