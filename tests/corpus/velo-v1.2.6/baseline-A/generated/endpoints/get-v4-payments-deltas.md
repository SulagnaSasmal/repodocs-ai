---
title: "List Payment Changes"
description: "Generated endpoint documentation for GET /v4/payments/deltas"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: List Payment Changes

## Summary

Get a paginated response listing payment changes.

## Endpoint

- Method: `GET`
- URL: `/v4/payments/deltas`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The Payor ID to find associated Payments. Format: uuid |
| updatedSince | string | yes | The updatedSince filter in the format YYYY-MM-DDThh:mm:ss+hh:mm. Format: date-time |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | The number of results to return in a page. Default: 100. Format: int32. Minimum: 1. Maximum: 1000 |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v4/payments/deltas?payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&updatedSince=2026-01-01T00%3A00%3A00Z&page=1&pageSize=100" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "content": [
    {
      "paymentAmount": 0,
      "paymentCurrency": "paymentCurrency",
      "paymentId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payorPaymentId": "payorPaymentId",
      "payoutId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "sourceAmount": 6,
      "sourceCurrency": "sourceCurrency",
      "status": "status"
    },
    {
      "paymentAmount": 0,
      "paymentCurrency": "paymentCurrency",
      "paymentId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payorPaymentId": "payorPaymentId",
      "payoutId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "sourceAmount": 6,
      "sourceCurrency": "sourceCurrency",
      "status": "status"
    }
  ],
  "links": [
    {
      "href": "href",
      "rel": "rel"
    },
    {
      "href": "href",
      "rel": "rel"
    }
  ],
  "page": {
    "numberOfElements": 0,
    "page": 5,
    "pageSize": 5,
    "totalElements": 6,
    "totalPages": 1
  }
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Bad Request |

## Performance Notes

Needs SME input
