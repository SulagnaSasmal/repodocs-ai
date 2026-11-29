---
title: "Cancel a payment"
description: "Generated endpoint documentation for DELETE /payments/{paymentId}"
service: "ledger-features-test-api"
component: "endpoint"
owner: "payments-eng"
api_version: "3.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Cancel a payment

## Summary

Cancel a payment

## Endpoint

- Method: `DELETE`
- URL: `/payments/{paymentId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0 (scopes: `ledger:write`, `ledger:admin`).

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
curl -X DELETE "https://api.ledger.example.com/v3/payments/pay_9f8e7d" \
  -H "Authorization: Bearer <token>"
```

## Response Example

This operation returns `204` with no response body.

## Error Codes

| Code | Description |
| --- | --- |
| 404 | Not found |

## Performance Notes

Needs SME input
