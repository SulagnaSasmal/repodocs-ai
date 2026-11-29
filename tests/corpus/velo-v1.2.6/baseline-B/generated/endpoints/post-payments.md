---
title: "Create a payment"
description: "Generated endpoint documentation for POST /payments"
service: "ledger-features-test-api"
component: "endpoint"
owner: "payments-eng"
api_version: "3.4.0"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Create a payment

## Summary

Create a payment

## Endpoint

- Method: `POST`
- URL: `/payments`

## Authentication Requirements

Authentication is required. Use OAuth 2.0 (scopes: `ledger:write`).

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Header Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| Idempotency-Key | string | yes | Needs SME input. Maximum length: 64 |

## Request Body

Request body is required. Fields not listed as required in the schema are optional. For nested fields, Required means required when the parent field is sent.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| amount | integer | yes | Needs SME input for field semantics. Minimum: 1. Maximum: 100000000 |
| currency | string | yes | Needs SME input for field semantics. Allowed values: `USD`, `EUR`, `GBP` |
| callbackUrl | string | no | Needs SME input for field semantics. Format: uri |
| method | one of: object | yes | Needs SME input |
| method.type | string | yes | Option 1 of 2 (Card). Needs SME input for field semantics. Allowed values: `card` |
| method.cardNumber | string | yes | Option 1 of 2 (Card). Needs SME input for field semantics. Minimum length: 12. Maximum length: 19 |
| method.cvv | string | no | Option 1 of 2 (Card). Needs SME input for field semantics. Pattern: `^[0-9]{3,4}$` |
| method.type | string | yes | Option 2 of 2 (Bank). Needs SME input for field semantics. Allowed values: `bank` |
| method.iban | string | yes | Option 2 of 2 (Bank). Needs SME input for field semantics. Minimum length: 15. Maximum length: 34 |
| method.bic | string | no | Option 2 of 2 (Bank). Needs SME input |
| metadata | object | no | Needs SME input for field semantics. A map: any keys are accepted |

## Request Example

```bash
curl -X POST "https://api.ledger.example.com/v3/payments" \
  -H "Authorization: Bearer <token>" \
  -H "Idempotency-Key: k-123" \
  -H "Content-Type: application/json" \
  -d '{"amount":1250,"currency":"USD","method":{"type":"card","cardNumber":"4242424242424242","cvv":"123"},"metadata":{"orderId":"ord_1"}}'
```

## Response Example

Status: `201`

```json
{
  "id": "pay_9f8e7d",
  "amount": 1250,
  "currency": "USD",
  "status": "pending",
  "method": {
    "type": "card",
    "last4": "4242"
  },
  "createdAt": "2026-01-02T03:04:05Z",
  "metadata": {
    "orderId": "ord_1"
  }
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Bad request |
| 409 | Conflict |

Error response body (`400`):

```json
{
  "title": "value",
  "status": 100,
  "detail": "value"
}
```

## Callbacks

- `paymentSettled`: the API sends `POST` to `{$request.body#/callbackUrl}`.

## Performance Notes

Needs SME input
