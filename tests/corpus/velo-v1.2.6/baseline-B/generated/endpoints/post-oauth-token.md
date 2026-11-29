---
title: "Issue an access token"
description: "Generated endpoint documentation for POST /oauth/token"
service: "ledger-features-test-api"
component: "endpoint"
owner: "payments-eng"
api_version: "3.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Issue an access token

## Summary

Issue an access token

## Endpoint

- Method: `POST`
- URL: `/oauth/token`

## Authentication Requirements

Authentication is required. Use HTTP Basic authentication.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Request body is required. Content type: `application/x-www-form-urlencoded`. Fields not listed as required in the schema are optional.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| grant_type | string | yes | Needs SME input for field semantics. Allowed values: `client_credentials`, `refresh_token` |
| scope | string | no | Needs SME input for field semantics. Example value: `ledger:read ledger:write` |
| refresh_token | string | no | Needs SME input |

## Request Example

```bash
curl -X POST "https://api.ledger.example.com/v3/oauth/token" \
  -u "<username>:<password>" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  --data-urlencode "grant_type=client_credentials" \
  --data-urlencode "scope=ledger:read ledger:write" \
  --data-urlencode "refresh_token=value"
```

## Response Example

Status: `200`

```json
{
  "access_token": "value",
  "token_type": "bearer",
  "expires_in": 1,
  "scope": "value"
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Bad request |

## Performance Notes

Needs SME input
