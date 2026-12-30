# Website dependency maintenance

Reviewed 30 December 2026. Use Node.js 24 for website builds and local development, matching the deployment and pull-request workflows.

## Security overrides

Docusaurus and its plugins retain older transitive dependency ranges. These overrides keep the patched versions while preserving the existing site and search plugin:

- `css-what` 8.1.0 or later fixes selector parsing issues, including [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4). Version 8 is ESM; the website's Node 24 build and search-index generation have been checked with this override.
- `websocket-driver` 0.8.3 or later fixes the outstanding WebSocket processing advisories, including [GHSA-mxfr-rg9v-vp3c](https://github.com/advisories/GHSA-mxfr-rg9v-vp3c). It is used transitively by the development server's SockJS stack, not by static GitHub Pages hosting.
- `parse5` 8.1.1 or later and `http-cache-semantics` 4.3.0 or later fix a denial-of-service and a cache-matching advisory published in December 2026.

Reassess the overrides when the parent packages adopt patched versions. Do not use `npm audit fix --force` to downgrade the search plugin automatically.

## Known open advisories

The `domutils` advisories from December 2026 are fixed only in version 4.1.0 or later. Version 4 removed functions, such as `isTag`, that `css-select` 4 and 5 call, and `cheerio-select` 2.1.0 (used by the search plugin through `cheerio`) does not work with `css-select` 7. Overriding either package makes the site build fail while the search index is generated. The site build uses `domutils` to process this repository's own pages. Add the override when `cheerio` supports `domutils` 4.

Eight `html-minifier-terser` advisories were published on 30 December 2026, two of them high severity: [GHSA-fqqw-8w82-9whr](https://github.com/advisories/GHSA-fqqw-8w82-9whr) (template injection) and [GHSA-8hjf-fpv2-qp3w](https://github.com/advisories/GHSA-8hjf-fpv2-qp3w) (denial of service). They cover every version up to 8.0.0, the latest, so there is no patched version to override with. Docusaurus uses 7.2.0, and `html-webpack-plugin` brings in 6.1.0. The site build uses the package to minify this repository's own pages, so an attacker would first need a harmful page merged here. Update when a patched version is released and Docusaurus works with it.

## Verification

After the 28 December 2026 updates, `npm audit` reported only the `domutils` advisories and the packages that depend on it, and `npm run build` completed, added the content-security policy to 24 pages and produced the same search index as before. The local development server was last checked on 20 December 2026. These results are a dependency-maintenance check, not a full security audit. CI builds the website before merge; deployment builds it again from `main`.
