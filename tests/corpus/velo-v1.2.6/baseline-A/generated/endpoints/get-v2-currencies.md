---
title: "List Supported Currencies"
description: "Generated endpoint documentation for GET /v2/currencies"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: List Supported Currencies

## Summary

List the supported currencies.

## Endpoint

- Method: `GET`
- URL: `/v2/currencies`

## Authentication Requirements

No authentication requirements are defined in the OpenAPI specification.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v2/currencies"
```

## Response Example

Status: `200`

```json
{
  "currencies": [
    {
      "currency": "USD",
      "maxPaymentAmount": 100000
    },
    {
      "currency": "USD",
      "maxPaymentAmount": 100000
    }
  ]
}
```

## Error Codes

The OpenAPI specification defines no error responses for this operation.

## Performance Notes

Needs SME input
