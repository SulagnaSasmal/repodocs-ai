---
title: "Read the browser session"
description: "Generated endpoint documentation for GET /session"
service: "ledger-features-test-api"
component: "endpoint"
owner: "payments-eng"
api_version: "3.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Read the browser session

## Summary

Read the browser session

## Endpoint

- Method: `GET`
- URL: `/session`

## Authentication Requirements

Authentication is required. Use API key in cookie `ledger_session`.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Cookie Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| csrf_token | string | yes | Needs SME input |
| theme | string | no | Needs SME input. Allowed values: `light`, `dark`. Default: light |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.ledger.example.com/v3/session" \
  --cookie "ledger_session=<api-key>; csrf_token=c5f1; theme=light"
```

## Response Example

Status: `200`

```json
{
  "userId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "expiresAt": "2026-01-01T00:00:00Z"
}
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input
