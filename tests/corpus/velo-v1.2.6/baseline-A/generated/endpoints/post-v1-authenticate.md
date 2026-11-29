---
title: "Authentication endpoint"
description: "Generated endpoint documentation for POST /v1/authenticate"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Authentication endpoint

## Summary

Use this endpoint to obtain an access token for calling Velo Payments APIs.

You need your API key and API secret issued by Velo

To login and get an access token the API key and API secret must be Base64 encoded by concatenating them with a colon between them

e.g. Given an ApiKey: 44a9537d-d55d-4b47-8082-14061c2bcdd8 and ApiSecret: c396b26b-137a-44fd-87f5-34631f8fd529

Using a Base64 encode function Base64Encoder().encode("44a9537d-d55d-4b47-8082-14061c2bcdd8:c396b26b-137a-44fd-87f5-34631f8fd529")

Included as a Basic Authorization header: -H "Authorization: Basic NDRhOTUzN2QtZDU1ZC00YjQ3LTgwODItMTQwNjFjMmJjZGQ4OmMzOTZiMjZiLTEzN2EtNDRmZC04N2Y1LTM0NjMxZjhmZDUyOQ=="

## Endpoint

- Method: `POST`
- URL: `/v1/authenticate`

## Authentication Requirements

Authentication is required. Use HTTP Basic authentication.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| grant_type | string | no | OAuth grant type. Should use 'client_credentials'. Default: client_credentials |

## Request Body

Not applicable.

## Request Example

```bash
curl -X POST "https://api.sandbox.velopayments.com/v1/authenticate?grant_type=client_credentials" \
  -u "<username>:<password>"
```

## Response Example

Status: `200`

Response headers:

- `Cache-Control`: Ensure clients do not cache request.
- `Pragma`: Ensure clients do not cache request.

```json
{
  "access_token": "IwOGYzYTlmM2YxOTQ5MGE3YmNmMDFkNTVk",
  "entityIds": [
    "entityIds",
    "entityIds"
  ],
  "expires_in": 1799,
  "refresh_token": "IwOGYzYTlmM2YxOTQ5MGE3YmNmMDFkNTVk",
  "scope": "example_scope",
  "token_type": "bearer"
}
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input
