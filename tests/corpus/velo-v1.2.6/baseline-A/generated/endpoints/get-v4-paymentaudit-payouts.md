---
title: "Get Payouts for Payor"
description: "Generated endpoint documentation for GET /v4/paymentaudit/payouts"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get Payouts for Payor

## Summary

Get List of payouts for payor

## Endpoint

- Method: `GET`
- URL: `/v4/paymentaudit/payouts`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | no | The id (UUID) of the payor funding the payout or the payor whose payees are being paid. Format: uuid |
| payoutMemo | string | no | Payout Memo filter - case insensitive sub-string match |
| status | string | no | Payout Status. Allowed values: `ACCEPTED`, `REJECTED`, `SUBMITTED`, `QUOTED`, `INSTRUCTED`, `COMPLETED`, `INCOMPLETE`, `CONFIRMED`, `WITHDRAWN` |
| submittedDateFrom | string | no | The submitted date from range filter. Format is yyyy-MM-dd. Format: date |
| submittedDateTo | string | no | The submitted date to range filter. Format is yyyy-MM-dd. Format: date |
| fromPayorName | string | no | The name of the payor whose payees are being paid. This filters via a case insensitive substring match. |
| scheduledForDateFrom | string | no | Filter payouts scheduled to run on or after the given date. Format is yyyy-MM-dd. Format: date |
| scheduledForDateTo | string | no | Filter payouts scheduled to run on or before the given date. Format is yyyy-MM-dd. Format: date |
| scheduleStatus | string | no | Payout Schedule Status. Allowed values: `ANY`, `SCHEDULED`, `EXECUTED`, `FAILED` |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | The number of results to return in a page. Default: 25. Format: int32. Minimum: 1. Maximum: 100 |
| sort | string | no | List of sort fields (e.g. ?sort=submittedDateTime:asc,instructedDateTime:asc,status:asc) Default is submittedDateTime:asc The supported sort fields are: submittedDateTime, instructedDateTime, status, totalPayments, payoutId, scheduledFor |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v4/paymentaudit/payouts?payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&status=ACCEPTED&submittedDateFrom=2026-01-01&submittedDateTo=2026-01-01&scheduledForDateFrom=2026-01-01&scheduledForDateTo=2026-01-01&scheduleStatus=ANY&page=1&pageSize=25" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "content": [
    {
      "dateTime": "2000-01-23T04:56:07.000+00:00",
      "fxSummaries": [
        {
          "creationDateTime": "2000-01-23T04:56:07.000+00:00",
          "fundingStatus": "fundingStatus",
          "invertedRate": 123.23,
          "paymentCurrency": "EUR",
          "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "rate": 123.23,
          "sourceCurrency": "EUR",
          "status": "status",
          "totalCost": 5,
          "totalPaymentAmount": 34235
        },
        {
          "creationDateTime": "2000-01-23T04:56:07.000+00:00",
          "fundingStatus": "fundingStatus",
          "invertedRate": 123.23,
          "paymentCurrency": "EUR",
          "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "rate": 123.23,
          "sourceCurrency": "EUR",
          "status": "status",
          "totalCost": 5,
          "totalPaymentAmount": 34235
        }
      ],
      "instructedDateTime": "instructedDateTime",
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payorName": "payorName",
      "payoutId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payoutMemo": "payoutMemo",
      "payoutType": "payoutType",
      "schedule": {
        "notificationsEnabled": true,
        "scheduleStatus": "SCHEDULED",
        "scheduledAt": "2000-01-23T04:56:07.000+00:00",
        "scheduledBy": "Aphra Behn",
        "scheduledByPrincipalId": "8946953b-1e3b-49cf-9da4-b704cbb78f3e",
        "scheduledFor": "2000-01-23T04:56:07.000+00:00"
      },
      "sourceAccountSummary": [
        {
          "currency": "EUR",
          "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "totalCost": 3344
        },
        {
          "currency": "EUR",
          "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "totalCost": 3344
        }
      ],
      "status": "status",
      "submittedDateTime": "submittedDateTime",
      "totalIncompletePayments": 6,
      "totalPayments": 0,
      "totalReturnedPayments": 1,
      "totalWithdrawnPayments": 5,
      "withdrawnDateTime": "2000-01-23T04:56:07.000+00:00"
    },
    {
      "dateTime": "2000-01-23T04:56:07.000+00:00",
      "fxSummaries": [
        {
          "creationDateTime": "2000-01-23T04:56:07.000+00:00",
          "fundingStatus": "fundingStatus",
          "invertedRate": 123.23,
          "paymentCurrency": "EUR",
          "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "rate": 123.23,
          "sourceCurrency": "EUR",
          "status": "status",
          "totalCost": 5,
          "totalPaymentAmount": 34235
        },
        {
          "creationDateTime": "2000-01-23T04:56:07.000+00:00",
          "fundingStatus": "fundingStatus",
          "invertedRate": 123.23,
          "paymentCurrency": "EUR",
          "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "rate": 123.23,
          "sourceCurrency": "EUR",
          "status": "status",
          "totalCost": 5,
          "totalPaymentAmount": 34235
        }
      ],
      "instructedDateTime": "instructedDateTime",
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payorName": "payorName",
      "payoutId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payoutMemo": "payoutMemo",
      "payoutType": "payoutType",
      "schedule": {
        "notificationsEnabled": true,
        "scheduleStatus": "SCHEDULED",
        "scheduledAt": "2000-01-23T04:56:07.000+00:00",
        "scheduledBy": "Aphra Behn",
        "scheduledByPrincipalId": "8946953b-1e3b-49cf-9da4-b704cbb78f3e",
        "scheduledFor": "2000-01-23T04:56:07.000+00:00"
      },
      "sourceAccountSummary": [
        {
          "currency": "EUR",
          "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "totalCost": 3344
        },
        {
          "currency": "EUR",
          "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "totalCost": 3344
        }
      ],
      "status": "status",
      "submittedDateTime": "submittedDateTime",
      "totalIncompletePayments": 6,
      "totalPayments": 0,
      "totalReturnedPayments": 1,
      "totalWithdrawnPayments": 5,
      "withdrawnDateTime": "2000-01-23T04:56:07.000+00:00"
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
