---
title: "Update an item"
description: "Generated endpoint documentation for PATCH /items/{itemId}"
service: "acme-inventory-api"
component: "endpoint"
owner: "inventory-eng"
api_version: "2.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-12-04"
security_impact: "medium"
---
# Endpoint: Update an item

## Summary

Applies a JSON merge patch.

## Endpoint

- Method: `PATCH`
- URL: `/items/{itemId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0 (scopes: `inventory:write`, `admin`).

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| itemId | string | yes | Item identifier. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Request body is required. Content type: `application/merge-patch+json`. The schema does not declare which individual fields are required.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| name | string | unspecified | Needs SME input for field semantics. Minimum length: 1. Maximum length: 80 |
| price | number | unspecified | Needs SME input for field semantics. Minimum: 0 |
| discount | number | unspecified | Needs SME input for field semantics. Nullable. Minimum: 0. Maximum: 0.9 |

## Request Example

```bash
curl -X PATCH "https://inventory.acme.test/v2/items/6f1c2b8e-9d3a-4a7e-8b2c-1d4e5f6a7b8c" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/merge-patch+json" \
  -d '{"name":"value","price":1,"discount":0.9}'
```

## Response Example

Status: `200`

```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "sku": "AAA-0000",
  "name": "value",
  "price": 1,
  "tags": [
    "value"
  ],
  "released_on": "2026-01-01",
  "contact_email": "user@example.com",
  "discount": 0.9,
  "created_at": "2026-01-01T00:00:00Z",
  "dimensions": {
    "width_mm": 1,
    "height_mm": 1
  },
  "kind": "physical",
  "weight_kg": 1,
  "download_url": "https://example.com"
}
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input
