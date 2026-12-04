---
title: "Get an item"
description: "Generated endpoint documentation for GET /items/{itemId}"
service: "acme-inventory-api"
component: "endpoint"
owner: "inventory-eng"
api_version: "2.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-12-04"
security_impact: "medium"
---
# Endpoint: Get an item

## Summary

Returns one item. Needs both an API key and Basic credentials, or a Bearer JWT.

## Endpoint

- Method: `GET`
- URL: `/items/{itemId}`

## Authentication Requirements

Authentication is required. Use one of these options: (1) both API key in header `X-API-Key` and HTTP Basic authentication; (2) HTTP Bearer token (JWT).

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| itemId | string | yes | Item identifier. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://inventory.acme.test/v2/items/6f1c2b8e-9d3a-4a7e-8b2c-1d4e5f6a7b8c" \
  -H "X-API-Key: <api-key>" \
  -u "<username>:<password>"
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

| Code | Description |
| --- | --- |
| 404 | Problem details. |

Error response body (`404`):

```json
{
  "title": "value",
  "status": 100,
  "detail": "value"
}
```

## Performance Notes

Needs SME input
