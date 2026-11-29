---
title: "V3 Get Payouts for Payor"
description: "Generated endpoint documentation for GET /v3/paymentaudit/payouts"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "deprecated"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
deprecated_since: "Needs SME input"
sunset_version: "Needs SME input"
replaced_by: "Needs SME input"
migration_guide: "Needs SME input"
---
# Endpoint: V3 Get Payouts for Payor

## Summary

Deprecated (use /v4/paymentaudit/payouts instead)

## Endpoint

- Method: `GET`
- URL: `/v3/paymentaudit/payouts`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The account owner Payor ID. Format: uuid |
| payoutMemo | string | no | Payout Memo filter - case insensitive sub-string match |
| status | string | no | Payout Status. Allowed values: `ACCEPTED`, `REJECTED`, `SUBMITTED`, `QUOTED`, `INSTRUCTED`, `COMPLETED`, `INCOMPLETE`, `CONFIRMED`, `WITHDRAWN` |
| submittedDateFrom | string | no | The submitted date from range filter. Format is yyyy-MM-dd. Format: date |
| submittedDateTo | string | no | The submitted date to range filter. Format is yyyy-MM-dd. Format: date |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | The number of results to return in a page. Default: 25. Format: int32. Minimum: 1. Maximum: 100 |
| sort | string | no | List of sort fields (e.g. ?sort=submittedDateTime:asc,instructedDateTime:asc,status:asc) Default is submittedDateTime:asc The supported sort fields are: submittedDateTime, instructedDateTime, status. |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v3/paymentaudit/payouts?payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&status=ACCEPTED&submittedDateFrom=2026-01-01&submittedDateTo=2026-01-01&page=1&pageSize=25" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

Some values in the spec's own example break its own schema: `content[].fxSummaries[].paymentCurrency` is 15 characters, longer than the spec's maximum length of 3; `content[].fxSummaries[].sourceCurrency` is 14 characters, longer than the spec's maximum length of 3; `content[].sourceAccountSummary[].currency` is 8 characters, longer than the spec's maximum length of 3. They are replaced here with values that fit; confirm with an SME.

```json
{
  "content": [
    {
      "fxSummaries": [
        {
          "creationDateTime": "2000-01-23T04:56:07.000+00:00",
          "fundingStatus": "fundingStatus",
          "invertedRate": 1.12,
          "paymentCurrency": "val",
          "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "rate": 1.12,
          "sourceCurrency": "val",
          "status": "status",
          "totalCost": 1234,
          "totalPaymentAmount": 1234
        },
        {
          "creationDateTime": "2000-01-23T04:56:07.000+00:00",
          "fundingStatus": "fundingStatus",
          "invertedRate": 1.12,
          "paymentCurrency": "val",
          "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "rate": 1.12,
          "sourceCurrency": "val",
          "status": "status",
          "totalCost": 1234,
          "totalPaymentAmount": 1234
        }
      ],
      "instructedDateTime": "instructedDateTime",
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payoutId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payoutMemo": "payoutMemo",
      "sourceAccountSummary": [
        {
          "currency": "val",
          "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "totalCost": 3434
        },
        {
          "currency": "val",
          "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "totalCost": 3434
        }
      ],
      "status": "status",
      "submittedDateTime": "submittedDateTime",
      "totalFailedPayments": 123,
      "totalIncompletePayments": 123,
      "totalPayments": 123,
      "withdrawnDateTime": "withdrawnDateTime"
    },
    {
      "fxSummaries": [
        {
          "creationDateTime": "2000-01-23T04:56:07.000+00:00",
          "fundingStatus": "fundingStatus",
          "invertedRate": 1.12,
          "paymentCurrency": "val",
          "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "rate": 1.12,
          "sourceCurrency": "val",
          "status": "status",
          "totalCost": 1234,
          "totalPaymentAmount": 1234
        },
        {
          "creationDateTime": "2000-01-23T04:56:07.000+00:00",
          "fundingStatus": "fundingStatus",
          "invertedRate": 1.12,
          "paymentCurrency": "val",
          "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "rate": 1.12,
          "sourceCurrency": "val",
          "status": "status",
          "totalCost": 1234,
          "totalPaymentAmount": 1234
        }
      ],
      "instructedDateTime": "instructedDateTime",
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payoutId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payoutMemo": "payoutMemo",
      "sourceAccountSummary": [
        {
          "currency": "val",
          "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "totalCost": 3434
        },
        {
          "currency": "val",
          "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "totalCost": 3434
        }
      ],
      "status": "status",
      "submittedDateTime": "submittedDateTime",
      "totalFailedPayments": 123,
      "totalIncompletePayments": 123,
      "totalPayments": 123,
      "withdrawnDateTime": "withdrawnDateTime"
    }
  ],
  "links": [
    {
      "href": "https://example.com",
      "rel": "first"
    },
    {
      "href": "https://example.com",
      "rel": "first"
    }
  ],
  "page": {
    "numberOfElements": 12,
    "page": 1,
    "pageSize": 25,
    "totalElements": 123,
    "totalPages": 123
  }
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Invalid request. See Error message payload for details of failure |
| 401 | Invalid access token. May be expired or invalid |
| 403 | The authentication does not have permissions to access the resource This usually occurs when there is a valid authentication instance (client or user) but they do not have the required permissions |
| 404 | The resource was not found or is no longer available |

Error response body (`400`):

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
  "httpStatusCode": 400
}
```

## Performance Notes

Needs SME input

## Deprecation

This endpoint is deprecated. The spec does not say since which version: Needs SME input.

## Migration

Needs SME input

Migration guide: Needs SME input.
