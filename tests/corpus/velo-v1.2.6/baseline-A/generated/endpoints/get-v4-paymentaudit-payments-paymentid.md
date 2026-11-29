---
title: "Get Payment"
description: "Generated endpoint documentation for GET /v4/paymentaudit/payments/{paymentId}"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get Payment

## Summary

Get the payment with the given id. This contains the payment history.

## Endpoint

- Method: `GET`
- URL: `/v4/paymentaudit/payments/{paymentId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| paymentId | string | yes | Payment Id. Format: uuid |

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| sensitive | boolean | no | Optional. If omitted or set to false, any Personal Identifiable Information (PII) values are returned masked. If set to true, and you have permission, the PII values will be returned as their original unmasked values. |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v4/paymentaudit/payments/3fa85f64-5717-4562-b3fc-2c963f66afa6?sensitive=true" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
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
