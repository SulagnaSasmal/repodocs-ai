---
title: "Get a payment"
description: "Generated endpoint documentation for GET /payments/{paymentId}"
service: "ledger-features-test-api"
component: "endpoint"
owner: "payments-eng"
api_version: "3.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get a payment

## Summary

Get a payment

## Endpoint

- Method: `GET`
- URL: `/payments/{paymentId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0 (scopes: `ledger:read`).

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| paymentId | string | yes | Needs SME input. Pattern: `^pay_[a-z0-9]+$` |

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.ledger.example.com/v3/payments/pay_9f8e7d" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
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
```

## Error Codes

| Code | Description |
| --- | --- |
| 404 | Not found |

## Performance Notes

Needs SME input
