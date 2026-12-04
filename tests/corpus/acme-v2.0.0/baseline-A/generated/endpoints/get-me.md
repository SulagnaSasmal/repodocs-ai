---
title: "Current user"
description: "Generated endpoint documentation for GET /me"
service: "acme-inventory-api"
component: "endpoint"
owner: "inventory-eng"
api_version: "2.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-12-04"
security_impact: "medium"
---
# Endpoint: Current user

## Summary

Returns the signed-in user.

## Endpoint

- Method: `GET`
- URL: `/me`

## Authentication Requirements

Authentication is required. Use API key in cookie `acme_session`.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://inventory.acme.test/v2/me" \
  --cookie "acme_session=<api-key>"
```

## Response Example

Status: `200`

```json
{
  "id": 1,
  "email": "user@example.com",
  "roles": [
    "viewer"
  ]
}
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input
