---
title: "Create a quote for the payout"
description: "Generated endpoint documentation for POST /v3/payouts/{payoutId}/quote"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Create a quote for the payout

## Summary

Create quote for a payout

## Endpoint

- Method: `POST`
- URL: `/v3/payouts/{payoutId}/quote`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payoutId | string | yes | Id of the payout. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X POST "https://api.sandbox.velopayments.com/v3/payouts/3fa85f64-5717-4562-b3fc-2c963f66afa6/quote" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "fxSummaries": [
    {
      "creationTime": "2022-10-30T09:45:09Z",
      "expiryTime": "2022-10-30T09:50:09Z",
      "fundingStatus": "FUNDED",
      "invertedRate": 1.12,
      "paymentCurrency": "USD",
      "quoteId": "af80d455-29dd-4e72-a000-495a9829a7d0",
      "rate": 0.89,
      "sourceCurrency": "USD",
      "status": "QUOTED",
      "totalPaymentAmount": 890000,
      "totalSourceAmount": 1000000
    },
    {
      "creationTime": "2022-10-30T09:45:09Z",
      "expiryTime": "2022-10-30T09:50:09Z",
      "fundingStatus": "FUNDED",
      "invertedRate": 1.12,
      "paymentCurrency": "USD",
      "quoteId": "af80d455-29dd-4e72-a000-495a9829a7d0",
      "rate": 0.89,
      "sourceCurrency": "USD",
      "status": "QUOTED",
      "totalPaymentAmount": 890000,
      "totalSourceAmount": 1000000
    }
  ]
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 404 | The resource was not found or is no longer available |
| 409 | The request contained data that would result in a duplicate value |

Error response body (`404`):

```json
{
  "correlationId": "ee53e01d-c078-43fd-abd4-47e92f4a06cf",
  "errors": [
    {
      "errorCode": "20110003",
      "errorData": {
        "content": {},
        "description": "The rejected CSV rows"
      },
      "errorMessage": "size must be between 0 and 10",
      "localisationDetails": {
        "parameters": {
          "max": "10",
          "min": "0"
        },
        "template": "size must be between {min} and {max}"
      },
      "location": "firstName",
      "locationType": "requestBody",
      "reasonCode": "validationError"
    }
  ],
  "httpStatusCode": 404
}
```

## Performance Notes

Needs SME input
