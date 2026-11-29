---
title: "Get List of Payments"
description: "Generated endpoint documentation for GET /v4/paymentaudit/payments"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get List of Payments

## Summary

Get payments for the given payor Id

## Endpoint

- Method: `GET`
- URL: `/v4/paymentaudit/payments`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payeeId | string | no | The UUID of the payee. Format: uuid |
| payorId | string | no | The account owner Payor Id. Required for external users. Format: uuid |
| payorName | string | no | The payor’s name. This filters via a case insensitive substring match. |
| remoteId | string | no | The remote id of the payees. |
| remoteSystemId | string | no | The id of the remote system that is orchestrating payments |
| status | string | no | Payment Status. Allowed values: `ACCEPTED`, `AWAITING_FUNDS`, `FUNDED`, `UNFUNDED`, `BANK_PAYMENT_REQUESTED`, `REJECTED`, `ACCEPTED_BY_RAILS`, `CONFIRMED`, `FAILED`, `RETURNED`, `WITHDRAWN` |
| transmissionType | string | no | Transmission Type • ACH • SAME_DAY_ACH • WIRE • GACHO. Allowed values: `ACH`, `SAME_DAY_ACH`, `WIRE`, `LOCAL`, `GACHO` |
| sourceAccountName | string | no | The source account name filter. This filters via a case insensitive substring match. |
| sourceAmountFrom | integer | no | The source amount from range filter. Filters for sourceAmount >= sourceAmountFrom. Format: int32 |
| sourceAmountTo | integer | no | The source amount to range filter. Filters for sourceAmount ⇐ sourceAmountTo. Format: int32 |
| sourceCurrency | string | no | The source currency filter. Filters based on an exact match on the currency. |
| paymentAmountFrom | integer | no | The payment amount from range filter. Filters for paymentAmount >= paymentAmountFrom. Format: int32 |
| paymentAmountTo | integer | no | The payment amount to range filter. Filters for paymentAmount ⇐ paymentAmountTo. Format: int32 |
| paymentCurrency | string | no | The payment currency filter. Filters based on an exact match on the currency. |
| submittedDateFrom | string | no | The submitted date from range filter. Format is yyyy-MM-dd. Format: date |
| submittedDateTo | string | no | The submitted date to range filter. Format is yyyy-MM-dd. Format: date |
| paymentMemo | string | no | The payment memo filter. This filters via a case insensitive substring match. |
| railsId | string | no | Payout Rails ID filter - case insensitive match. Any value is allowed, but you should use one of the supported railsId values. To get this list of values, you should call the 'Get Supported Rails' endpoint. |
| scheduledForDateFrom | string | no | Filter payouts scheduled to run on or after the given date. Format is yyyy-MM-dd. Format: date |
| scheduledForDateTo | string | no | Filter payouts scheduled to run on or before the given date. Format is yyyy-MM-dd. Format: date |
| scheduleStatus | string | no | Payout Schedule Status. Allowed values: `ANY`, `SCHEDULED`, `EXECUTED`, `FAILED` |
| postInstructFxStatus | string | no | The status of the post instruct FX step if one was required for the payment. Allowed values: `ANY`, `INITIATED`, `CANCELLED`, `EXECUTED`, `COMPLETED`, `RETURNED`, `RESUBMITTED`, `REFUNDED` |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | The number of results to return in a page. Default: 25. Format: int32. Minimum: 1. Maximum: 100 |
| sort | string | no | List of sort fields (e.g. ?sort=submittedDateTime:asc,status:asc). Default is sort by submittedDateTime:desc,paymentId:asc The supported sort fields are: sourceAmount, sourceCurrency, paymentAmount, paymentCurrency, routingNumber, accountNumber, remoteId, submittedDateTime, status and paymentId |
| sensitive | boolean | no | Optional. If omitted or set to false, any Personal Identifiable Information (PII) values are returned masked. If set to true, and you have permission, the PII values will be returned as their original unmasked values. |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v4/paymentaudit/payments?payeeId=3fa85f64-5717-4562-b3fc-2c963f66afa6&payorId=3fa85f64-5717-4562-b3fc-2c963f66afa6&status=ACCEPTED&transmissionType=ACH&sourceAmountFrom=1&sourceAmountTo=1&paymentAmountFrom=1&paymentAmountTo=1&submittedDateFrom=2026-01-01&submittedDateTo=2026-01-01&scheduledForDateFrom=2026-01-01&scheduledForDateTo=2026-01-01&scheduleStatus=ANY&postInstructFxStatus=ANY&page=1&pageSize=25&sensitive=true" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "content": [
    {
      "accountName": "My Account Name",
      "accountNumber": "123123232323",
      "autoWithdrawnReasonCode": "autoWithdrawnReasonCode",
      "countryCode": "US",
      "events": [
        {
          "accountName": "accountName",
          "accountNumber": "accountNumber",
          "eventDateTime": "2000-01-23T04:56:07.000+00:00",
          "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "eventType": "eventType",
          "iban": "iban",
          "paymentAmount": 1299,
          "paymentCurrency": "EUR",
          "principal": "principal",
          "routingNumber": "routingNumber",
          "scheduledAt": "2000-01-23T04:56:07.000+00:00",
          "scheduledBy": "Aphra Behn",
          "scheduledFor": "2000-01-23T04:56:07.000+00:00",
          "sourceAmount": 1299,
          "sourceCurrency": "EUR"
        },
        {
          "accountName": "accountName",
          "accountNumber": "accountNumber",
          "eventDateTime": "2000-01-23T04:56:07.000+00:00",
          "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "eventType": "eventType",
          "iban": "iban",
          "paymentAmount": 1299,
          "paymentCurrency": "EUR",
          "principal": "principal",
          "routingNumber": "routingNumber",
          "scheduledAt": "2000-01-23T04:56:07.000+00:00",
          "scheduledBy": "Aphra Behn",
          "scheduledFor": "2000-01-23T04:56:07.000+00:00",
          "sourceAmount": 1299,
          "sourceCurrency": "EUR"
        }
      ],
      "filenameReference": "file ref",
      "fundingStatus": "fundingStatus",
      "iban": "DE89 3704 0044 0532 0130 00",
      "individualIdentificationNumber": "1231231adf",
      "invertedRate": 3.616076749251911,
      "isPaymentCcyBaseCcy": true,
      "payeeAddressCountryCode": "US",
      "payeeId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "paymentAmount": 7,
      "paymentChannelId": "123asdf",
      "paymentChannelName": "My Payment Channel",
      "paymentCurrency": "EUR",
      "paymentId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "paymentMemo": "Payment memo",
      "paymentMetadata": "sample metadata",
      "paymentScheme": "paymentScheme",
      "paymentTrackingReference": "paymentTrackingReference",
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payorName": "payorName",
      "payorPaymentId": "123123asdf",
      "payout": {
        "payoutFrom": {
          "dbaName": "dbaName",
          "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "payorName": "payorName",
          "principal": "principal",
          "principalId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91"
        },
        "payoutId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
        "payoutTo": {
          "dbaName": "dbaName",
          "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "payorName": "payorName",
          "principal": "principal",
          "principalId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91"
        }
      },
      "postInstructFxInfo": {
        "fxMode": "MANUAL",
        "fxStatus": "INITIATED",
        "fxStatusUpdatedAt": "2000-01-23T04:56:07.000+00:00",
        "fxTransactionReference": "AB123GHI"
      },
      "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "railsBatchId": "railsBatchId",
      "railsId": "asdf123",
      "railsPaymentId": "railsPaymentId",
      "rate": 9.301444243932576,
      "rejectionReason": "rejectionReason",
      "remoteId": "aasdf123",
      "remoteSystemId": "REMOTE_SYSTEM_ID",
      "remoteSystemPaymentId": "remoteSystemPaymentId",
      "returnCost": 1232,
      "returnReason": "Some Reason Value",
      "routingNumber": "123123123123",
      "schedule": {
        "notificationsEnabled": true,
        "scheduleStatus": "SCHEDULED",
        "scheduledAt": "2000-01-23T04:56:07.000+00:00",
        "scheduledBy": "Aphra Behn",
        "scheduledByPrincipalId": "8946953b-1e3b-49cf-9da4-b704cbb78f3e",
        "scheduledFor": "2000-01-23T04:56:07.000+00:00"
      },
      "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "sourceAccountName": "My Account",
      "sourceAmount": 12345,
      "sourceCurrency": "EUR",
      "status": "status",
      "submittedDateTime": "2000-01-23T04:56:07.000+00:00",
      "traceNumber": "abodu123",
      "transmissionType": "transmissionType",
      "withdrawable": true,
      "withdrawnReason": "withdrawnReason"
    },
    {
      "accountName": "My Account Name",
      "accountNumber": "123123232323",
      "autoWithdrawnReasonCode": "autoWithdrawnReasonCode",
      "countryCode": "US",
      "events": [
        {
          "accountName": "accountName",
          "accountNumber": "accountNumber",
          "eventDateTime": "2000-01-23T04:56:07.000+00:00",
          "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "eventType": "eventType",
          "iban": "iban",
          "paymentAmount": 1299,
          "paymentCurrency": "EUR",
          "principal": "principal",
          "routingNumber": "routingNumber",
          "scheduledAt": "2000-01-23T04:56:07.000+00:00",
          "scheduledBy": "Aphra Behn",
          "scheduledFor": "2000-01-23T04:56:07.000+00:00",
          "sourceAmount": 1299,
          "sourceCurrency": "EUR"
        },
        {
          "accountName": "accountName",
          "accountNumber": "accountNumber",
          "eventDateTime": "2000-01-23T04:56:07.000+00:00",
          "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "eventType": "eventType",
          "iban": "iban",
          "paymentAmount": 1299,
          "paymentCurrency": "EUR",
          "principal": "principal",
          "routingNumber": "routingNumber",
          "scheduledAt": "2000-01-23T04:56:07.000+00:00",
          "scheduledBy": "Aphra Behn",
          "scheduledFor": "2000-01-23T04:56:07.000+00:00",
          "sourceAmount": 1299,
          "sourceCurrency": "EUR"
        }
      ],
      "filenameReference": "file ref",
      "fundingStatus": "fundingStatus",
      "iban": "DE89 3704 0044 0532 0130 00",
      "individualIdentificationNumber": "1231231adf",
      "invertedRate": 3.616076749251911,
      "isPaymentCcyBaseCcy": true,
      "payeeAddressCountryCode": "US",
      "payeeId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "paymentAmount": 7,
      "paymentChannelId": "123asdf",
      "paymentChannelName": "My Payment Channel",
      "paymentCurrency": "EUR",
      "paymentId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "paymentMemo": "Payment memo",
      "paymentMetadata": "sample metadata",
      "paymentScheme": "paymentScheme",
      "paymentTrackingReference": "paymentTrackingReference",
      "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "payorName": "payorName",
      "payorPaymentId": "123123asdf",
      "payout": {
        "payoutFrom": {
          "dbaName": "dbaName",
          "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "payorName": "payorName",
          "principal": "principal",
          "principalId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91"
        },
        "payoutId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
        "payoutTo": {
          "dbaName": "dbaName",
          "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
          "payorName": "payorName",
          "principal": "principal",
          "principalId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91"
        }
      },
      "postInstructFxInfo": {
        "fxMode": "MANUAL",
        "fxStatus": "INITIATED",
        "fxStatusUpdatedAt": "2000-01-23T04:56:07.000+00:00",
        "fxTransactionReference": "AB123GHI"
      },
      "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "railsBatchId": "railsBatchId",
      "railsId": "asdf123",
      "railsPaymentId": "railsPaymentId",
      "rate": 9.301444243932576,
      "rejectionReason": "rejectionReason",
      "remoteId": "aasdf123",
      "remoteSystemId": "REMOTE_SYSTEM_ID",
      "remoteSystemPaymentId": "remoteSystemPaymentId",
      "returnCost": 1232,
      "returnReason": "Some Reason Value",
      "routingNumber": "123123123123",
      "schedule": {
        "notificationsEnabled": true,
        "scheduleStatus": "SCHEDULED",
        "scheduledAt": "2000-01-23T04:56:07.000+00:00",
        "scheduledBy": "Aphra Behn",
        "scheduledByPrincipalId": "8946953b-1e3b-49cf-9da4-b704cbb78f3e",
        "scheduledFor": "2000-01-23T04:56:07.000+00:00"
      },
      "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "sourceAccountName": "My Account",
      "sourceAmount": 12345,
      "sourceCurrency": "EUR",
      "status": "status",
      "submittedDateTime": "2000-01-23T04:56:07.000+00:00",
      "traceNumber": "abodu123",
      "transmissionType": "transmissionType",
      "withdrawable": true,
      "withdrawnReason": "withdrawnReason"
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
    "totalElements": 12,
    "totalPages": 12
  }
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Invalid request. See Error message payload for details of failure |
| 401 | Invalid access token. May be expired or invalid |
| 403 | The authentication does not have permissions to access the resource This usually occurs when there is a valid authentication instance (client or user) but they do not have the required permissions |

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
