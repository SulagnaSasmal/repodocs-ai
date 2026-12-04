---
title: "Delete an item"
description: "Generated endpoint documentation for DELETE /items/{itemId}"
service: "acme-inventory-api"
component: "endpoint"
owner: "inventory-eng"
api_version: "2.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-12-04"
security_impact: "medium"
---
# Endpoint: Delete an item

## Summary

Deletes an item permanently.

## Endpoint

- Method: `DELETE`
- URL: `/items/{itemId}`

## Authentication Requirements

Authentication is required. Use HTTP Basic authentication.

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
curl -X DELETE "https://inventory.acme.test/v2/items/6f1c2b8e-9d3a-4a7e-8b2c-1d4e5f6a7b8c" \
  -u "<username>:<password>"
```

## Response Example

This operation returns `204` with no response body.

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
