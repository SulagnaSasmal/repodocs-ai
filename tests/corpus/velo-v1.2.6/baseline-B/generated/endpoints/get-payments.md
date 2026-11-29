---
title: "List payments"
description: "Generated endpoint documentation for GET /payments"
service: "ledger-features-test-api"
component: "endpoint"
owner: "payments-eng"
api_version: "3.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: List payments

## Summary

Lists payments. Pagination uses the Link header.

## Endpoint

- Method: `GET`
- URL: `/payments`

## Authentication Requirements

Authentication is required. Use OAuth 2.0 (scopes: `ledger:read`).

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| status | `array<string>` | no | Filter by one or more statuses. Allowed values for each item: `pending`, `settled`, `failed` |
| limit | integer | no | Needs SME input. Default: 50. Minimum: 1. Maximum: 200 |
| filter | object | no | Needs SME input |
| filter[currency] | string | no | Sent as `filter[currency]`. Allowed values: `USD`, `EUR` |
| filter[minAmount] | integer | no | Sent as `filter[minAmount]`. Minimum: 0 |

## Header Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| X-Request-Id | string | yes | Needs SME input. Format: uuid |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.ledger.example.com/v3/payments?status=pending&limit=50&filter%5Bcurrency%5D=USD&filter%5BminAmount%5D=1" \
  -H "Authorization: Bearer <token>" \
  -H "X-Request-Id: 5b1f0c1e-8f77-4a0a-9b7e-1f2d3c4b5a69"
```

## Response Example

Status: `200`

Response headers:

- `Link`: RFC 8288 pagination links.

```json
[
  {
    "amount": 1,
    "currency": "USD",
    "id": "value",
    "status": "pending",
    "createdAt": "2026-01-01T00:00:00Z",
    "method": {
      "type": "card",
      "last4": "valu"
    },
    "metadata": {}
  }
]
```

## Error Codes

| Code | Description |
| --- | --- |
| 401 | Unauthorized |

Error response body (`401`):

```json
{
  "title": "value",
  "status": 100,
  "detail": "value"
}
```

## Performance Notes

Needs SME input
