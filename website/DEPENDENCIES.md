# Website dependency maintenance

Reviewed 30 December 2026. Use Node.js 24 for website builds and local development, matching the deployment and pull-request workflows.

## Security overrides

Docusaurus and its plugins retain older transitive dependency ranges. These overrides keep the patched versions while preserving the existing site and search plugin:

- `css-what` 8.1.0 or later fixes selector parsing issues, including [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4). Version 8 is ESM; the website's Node 24 build and search-index generation have been checked with this override.
- `websocket-driver` 0.8.3 or later fixes the outstanding WebSocket processing advisories, including [GHSA-mxfr-rg9v-vp3c](https://github.com/advisories/GHSA-mxfr-rg9v-vp3c). It is used transitively by the development server's SockJS stack, not by static GitHub Pages hosting.
- `parse5` 8.1.1 or later and `http-cache-semantics` 4.3.0 or later fix a denial-of-service and a cache-matching advisory published in December 2026.

Reassess the overrides when the parent packages adopt patched versions. Do not use `npm audit fix --force` to downgrade the search plugin automatically.

## Local stand-ins

Two packages cannot be fixed with a version override alone. `package.json` lists each one as a dependency that points at a folder in `compat/`, and an override makes every other package use that folder.

- `compat/domutils` replaces `domutils`. The advisories from December 2026 are fixed only in version 4.1.0 or later, which removed seven functions, such as `isTag`, that `cheerio`, `css-select` 4 and 5, and `htmlparser2` still call. The stand-in is the patched version 4 with those functions added back. Remove it when those packages support `domutils` 4.
- `compat/html-minifier` replaces `html-minifier-terser`. Eight advisories were published on 30 December 2026, including [GHSA-fqqw-8w82-9whr](https://github.com/advisories/GHSA-fqqw-8w82-9whr) and [GHSA-8hjf-fpv2-qp3w](https://github.com/advisories/GHSA-8hjf-fpv2-qp3w). They cover every version up to 8.0.0, the latest, so there is no patched version to use. The stand-in returns the HTML unchanged, which makes the pages about 2% larger. Remove it when a patched version is released and Docusaurus works with it.

To remove a stand-in, delete its folder, its dependency and its override, then run `npm install` and check the build.

If `npm install` adds a `compat/` path inside another package's folder to `package-lock.json`, the link is broken, even though `npm audit` reports no problems. Check with `npm ls domutils html-minifier-terser`, which must not report anything as invalid.

## Verification

On 30 December 2026, after a clean `npm ci`, `npm audit` reported no vulnerabilities. `npm run build` completed and added the content-security policy to 24 pages. The text of every page and the search index matched the previous build. All 24 pages opened in Chrome without errors, search returned results, and the local development server served the home page. These results are a dependency-maintenance check, not a full security audit. CI builds the website before merge; deployment builds it again from `main`.
