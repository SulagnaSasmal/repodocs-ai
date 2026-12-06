# Third-party OpenAPI fixtures

These specs were written by other people, so the adopter tests do not only run against examples written to pass. They are used unchanged.

| File | What it exercises |
| --- | --- |
| `petstore-expanded.yaml` | `allOf`, `$ref` schemas, no security, a 204 response |
| `uspto.yaml` | server variables, a form-encoded request body, a path at `/` |
| `link-example.yaml` | deep paths, response links |
| `api-with-examples.yaml` | named response examples with no schema |
| `callback-example.yaml` | callbacks, query parameters |
| `ably-platform.yaml` | a real 22-operation API: `oneOf` request bodies, readOnly and writeOnly fields, enums in bodies, nested objects, basic and bearer auth, `security: []`, a spec example that leaves out a required field |
| `vonage-conversation.yaml` | request bodies defined under `components/requestBodies`, date examples, nested `oneOf` fields with five shapes, deprecated operations, spec examples that show fields their schema does not define |
| `adyen-checkout.yaml` | a large real OpenAPI 3.1 spec (25 operations, about 630 KB): deep nested `oneOf` request bodies, enums inside arrays, Basic and API-key auth, path parameters with no example, spec examples that give numbers as strings |
| `apideck-crm.yaml` | Apideck CRM API 10.0.0, OpenAPI 3.0.3, 40 operations: deepObject query parameters with nested enums, an API key sent in `Authorization` with a `Bearer` prefix, required header parameters, nullable and minLength fields, `anyOf`, deprecated fields |
| `velo-payments.yaml` | Velo Payments APIs 2.34.63, OpenAPI 3.0.2, 100 operations: OAuth 2.0 client credentials plus HTTP Basic on the token endpoint, `security: []` on some operations, 43 readOnly fields (some nested in request bodies), CSV downloads, bodies that can be JSON or multipart, phone-number patterns, and spec examples that break their own schema (numbers for strings, a string for an object, values too long) |
| `discourse.yaml` | Discourse API, OpenAPI 3.1, 84 operations: no security scheme with the API key sent as plain header parameters on some operations only, multipart uploads, operations with no success response, 3.1 type arrays, two servers, an API description that carries its own curl examples |
| `ory-kratos.json` | Ory Kratos (Identities API), OpenAPI 3.0.3, 60 operations: an empty `info.version`, a `Cookie` header parameter, an API key in `Authorization`, `oneOf` bodies, nullable fields, bare e-mail addresses in descriptions |
| `ory-hydra.json` | Ory Hydra, OpenAPI 3.0.3, 52 operations: an empty `info.version`, Basic, Bearer and OAuth 2.0 together, a reversed Markdown link in a description |

Source of the first five: the [OpenAPI Initiative's learn.openapis.org examples](https://github.com/OAI/learn.openapis.org/tree/main/examples/v3.0), licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Copyright the OpenAPI Initiative contributors.

`ably-platform.yaml` is the Ably Platform API 1.1.0 as published in the [APIs.guru OpenAPI Directory](https://github.com/APIs-guru/openapi-directory/blob/main/APIs/ably.io/platform/1.1.0/openapi.yaml) (CC0 1.0), originally from [Ably's open-specs](https://github.com/ably/open-specs). It was the spec used in the v1.2.0 fresh-agent release check.

`vonage-conversation.yaml` is the Vonage (Nexmo) Conversation API 2.0.1 from the [APIs.guru OpenAPI Directory](https://github.com/APIs-guru/openapi-directory/blob/main/APIs/nexmo.com/conversation/2.0.1/openapi.yaml) (CC0 1.0). It was the spec used in the v1.2.1 fresh-agent release check.

`adyen-checkout.yaml` is the Adyen Checkout API v70 from the [APIs.guru OpenAPI Directory](https://github.com/APIs-guru/openapi-directory) (CC0 1.0), originally from [Adyen's adyen-openapi](https://github.com/Adyen/adyen-openapi). It was the spec used in the v1.2.2 fresh-agent release check.

`apideck-crm.yaml` is the Apideck CRM API 10.0.0 from the [APIs.guru OpenAPI Directory](https://github.com/APIs-guru/openapi-directory) (CC0 1.0). It was the spec used in the v1.2.4 fresh-agent release check.

`discourse.yaml` is the Discourse API from the [APIs.guru OpenAPI Directory](https://github.com/APIs-guru/openapi-directory) (CC0 1.0), originally published at docs.discourse.org under the MIT licence. It was the spec used in the v1.2.5 fresh-agent release check.

`velo-payments.yaml` is the Velo Payments APIs 2.34.63 from the [APIs.guru OpenAPI Directory](https://github.com/APIs-guru/openapi-directory) (CC0 1.0), originally published by Velo Payments in [VeloOpenApi](https://github.com/velopaymentsapi/VeloOpenApi) under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). It was converted from JSON to YAML with no other change. It was the spec used in the v1.2.6 fresh-agent release check.

`../probes/ledger-features.json` is not third-party: it is a small synthetic spec written for the v1.2.6 release check (CC0 1.0) to cover what Velo lacks: cookie parameters, writeOnly fields, form-encoded bodies, `oneOf` with a discriminator, OAuth scopes, callbacks and a `Link` response header.

`ory-kratos.json` and `ory-hydra.json` are `spec/api.json` from the `master` branches of [ory/kratos](https://github.com/ory/kratos) and [ory/hydra](https://github.com/ory/hydra) as of 4 December 2026, licensed under the Apache License 2.0. Copyright Ory Corp. They were used in the v2.0.0 fresh-agent release check.
