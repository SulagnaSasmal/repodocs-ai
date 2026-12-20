# Website dependency maintenance

Reviewed 20 December 2026. Use Node.js 24 for website builds and local development, matching the deployment and pull-request workflows.

## Security overrides

Docusaurus and its plugins retain older transitive dependency ranges. These overrides keep the patched versions while preserving the existing site and search plugin:

- `css-what` 8.1.0 or later fixes selector parsing issues, including [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4). Version 8 is ESM; the website's Node 24 build and search-index generation have been checked with this override.
- `websocket-driver` 0.8.3 or later fixes the outstanding WebSocket processing advisories, including [GHSA-mxfr-rg9v-vp3c](https://github.com/advisories/GHSA-mxfr-rg9v-vp3c). It is used transitively by the development server's SockJS stack, not by static GitHub Pages hosting.

Reassess the overrides when the parent packages adopt patched versions. Do not use `npm audit fix --force` to downgrade the search plugin automatically.

## Verification

After the dependency updates, `npm audit` reports zero vulnerabilities, `npm run build` completes and adds the content-security policy to 24 pages, and the local development server responds with HTTP 200 at `/repodocs-ai/`. These results are a dependency-maintenance check, not a full security audit. CI builds the website before merge; deployment builds it again from `main`.
