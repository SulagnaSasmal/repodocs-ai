---
title: "Create an account"
description: "Generated endpoint documentation for POST /accounts"
service: "ledger-features-test-api"
component: "endpoint"
owner: "payments-eng"
api_version: "3.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Create an account

## Summary

Create an account

## Endpoint

- Method: `POST`
- URL: `/accounts`

## Authentication Requirements

Authentication is required. Use OAuth 2.0 (scopes: `ledger:read`).

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Request body is required. Fields not listed as required in the schema are optional. For nested fields, Required means required when the parent field is sent.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| kind | string | yes | Needs SME input for field semantics. Allowed values: `business`, `personal` |
| name | string | yes | Needs SME input for field semantics. Maximum length: 80 |
| registrationNumber | string | no | Needs SME input for field semantics. Nullable |
| owner | object | yes | Needs SME input |
| owner.email | string | yes | Needs SME input for field semantics. Format: email |
| owner.password | string | no | Needs SME input for field semantics. Minimum length: 8 |

## Request Example

```bash
curl -X POST "https://api.ledger.example.com/v3/accounts" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"kind":"business","name":"Acme Ltd","registrationNumber":"RC123456","owner":{"email":"a@acme.example","password":"s3cret-pass"}}'
```

## Response Example

Status: `201`

```json
{
  "id": 7,
  "kind": "business",
  "name": "Acme Ltd",
  "registrationNumber": "RC123456",
  "owner": {
    "email": "a@acme.example"
  }
}
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input
