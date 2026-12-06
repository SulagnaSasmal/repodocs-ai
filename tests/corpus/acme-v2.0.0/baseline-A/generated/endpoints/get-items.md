---
title: "List items"
description: "Generated endpoint documentation for GET /items"
service: "acme-inventory-api"
component: "endpoint"
owner: "inventory-eng"
api_version: "2.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-12-04"
security_impact: "medium"
---
# Endpoint: List items

## Summary

Returns a page of inventory items.

## Endpoint

- Method: `GET`
- URL: `/items`

## Authentication Requirements

Authentication is required. Use OAuth 2.0 (scopes: `inventory:read`) or API key in header `X-API-Key`.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| limit | integer | no | Page size. Default: 20. Minimum: 1. Maximum: 100 |
| status | string | yes | Item status filter. Allowed values: `active`, `archived` |
| sku | string | no | Exact SKU. Pattern: `^[A-Z]{3}-[0-9]{4}$` |
| updated_since | string | no | Only items updated after this instant. Format: date-time |

## Header Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| X-Request-Id | string | no | Correlation identifier. Format: uuid |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://inventory.acme.test/v2/items?limit=20&status=active&sku=ABC-1234&updated_since=2026-01-31T10%3A00%3A00Z" \
  -H "Authorization: Bearer <token>" \
  -H "X-Request-Id: 3fa85f64-5717-4562-b3fc-2c963f66afa6"
```

## Response Example

Status: `200`

```json
{
  "data": [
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
  ],
  "total": 1,
  "next_cursor": "value"
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Problem details. |
| 401 | Problem details. |

Error response body (`400`):

```json
{
  "title": "value",
  "status": 100,
  "detail": "value"
}
```

## Performance Notes

Needs SME input
