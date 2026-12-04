---
title: "Create an item"
description: "Generated endpoint documentation for POST /items"
service: "acme-inventory-api"
component: "endpoint"
owner: "inventory-eng"
api_version: "2.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-12-04"
security_impact: "medium"
---
# Endpoint: Create an item

## Summary

Creates an inventory item.

## Endpoint

- Method: `POST`
- URL: `/items`

## Authentication Requirements

Authentication is required. Use OAuth 2.0 (scopes: `inventory:write`).

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Request body is required. Fields not listed as required in the schema are optional. For nested fields, Required means required when the parent field is sent.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| sku | string | yes | Needs SME input for field semantics. Pattern: `^[A-Z]{3}-[0-9]{4}$` |
| name | string | yes | Needs SME input for field semantics. Minimum length: 1. Maximum length: 80 |
| price | number | yes | Needs SME input for field semantics. Minimum: 0. Maximum: 1000000 |
| tags | `array<string>` | no | Needs SME input |
| released_on | string | no | Needs SME input for field semantics. Format: date |
| contact_email | string | no | Needs SME input for field semantics. Format: email |
| discount | number | no | Needs SME input for field semantics. Nullable. Minimum: 0. Maximum: 0.9 |
| secret_note | string | no | Needs SME input |
| dimensions | object | no | Needs SME input |
| dimensions.width_mm | integer | yes | Needs SME input for field semantics. Minimum: 1 |
| dimensions.height_mm | integer | yes | Needs SME input for field semantics. Minimum: 1 |
| kind | string | yes | Needs SME input for field semantics. Allowed values: `physical`, `digital` |
| weight_kg | number | no | Needs SME input for field semantics. Minimum: 0 |
| download_url | string | no | Needs SME input for field semantics. Format: uri |

## Request Example

```bash
curl -X POST "https://inventory.acme.test/v2/items" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"sku":"ABC-1234","name":"Steel bolt","price":0.25,"tags":["hardware","bolts"],"released_on":"2026-03-01","contact_email":"buyer@acme.test","discount":null,"secret_note":"internal","kind":"physical","weight_kg":0.01}'
```

## Response Example

Status: `201`

```json
{
  "id": "6f1c2b8e-9d3a-4a7e-8b2c-1d4e5f6a7b8c",
  "sku": "ABC-1234",
  "name": "Steel bolt",
  "price": 0.25,
  "tags": [
    "hardware",
    "bolts"
  ],
  "released_on": "2026-03-01",
  "contact_email": "buyer@acme.test",
  "discount": null,
  "created_at": "2026-03-01T12:00:00+02:00",
  "kind": "physical",
  "weight_kg": 0.01
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Problem details. |
| 409 | Problem details. |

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
