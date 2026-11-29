---
title: "V3 Get Payment"
description: "Generated endpoint documentation for GET /v3/paymentaudit/payments/{paymentId}"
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
# Endpoint: V3 Get Payment

## Summary

Deprecated (use /v4/paymentaudit/payments/&lt;paymentId> instead)

## Endpoint

- Method: `GET`
- URL: `/v3/paymentaudit/payments/{paymentId}`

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
curl -X GET "https://api.sandbox.velopayments.com/v3/paymentaudit/payments/3fa85f64-5717-4562-b3fc-2c963f66afa6?sensitive=true" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

Some values in the spec's own example break its own schema: `events[].paymentCurrency` is 15 characters, longer than the spec's maximum length of 3; `events[].sourceCurrency` is 14 characters, longer than the spec's maximum length of 3; `paymentCurrency` is 15 characters, longer than the spec's maximum length of 3; `sourceCurrency` is 14 characters, longer than the spec's maximum length of 3. They are replaced here with values that fit; confirm with an SME.

```json
{
  "accountName": "My Account Name",
  "accountNumber": "123123232323",
  "countryCode": "US",
  "events": [
    {
      "accountName": "My account",
      "accountNumber": "123123123",
      "eventDateTime": "2000-01-23T04:56:07.000+00:00",
      "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "eventType": "eventType",
      "iban": "DE89 3704 0044 0532 0130 00",
      "paymentAmount": 1299,
      "paymentCurrency": "val",
      "principal": "Prinicple example",
      "routingNumber": "123123123",
      "sourceAmount": 1299,
      "sourceCurrency": "val"
    },
    {
      "accountName": "My account",
      "accountNumber": "123123123",
      "eventDateTime": "2000-01-23T04:56:07.000+00:00",
      "eventId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
      "eventType": "eventType",
      "iban": "DE89 3704 0044 0532 0130 00",
      "paymentAmount": 1299,
      "paymentCurrency": "val",
      "principal": "Prinicple example",
      "routingNumber": "123123123",
      "sourceAmount": 1299,
      "sourceCurrency": "val"
    }
  ],
  "filenameReference": "file ref",
  "fundingStatus": "fundingStatus",
  "iban": "DE89 3704 0044 0532 0130 00",
  "individualIdentificationNumber": "1231231adf",
  "invertedRate": 1.4658129,
  "payeeId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "paymentAmount": 0,
  "paymentChannelId": "123asdf",
  "paymentChannelName": "My Payment Channel",
  "paymentCurrency": "val",
  "paymentId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "paymentMemo": "Payment memo",
  "paymentScheme": "paymentScheme",
  "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "payorName": "payorName",
  "payorPaymentId": "123123asdf",
  "quoteId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "railsBatchId": "railsBatchId",
  "railsId": "asdf123",
  "railsPaymentId": "railsPaymentId",
  "rate": 6.0274563,
  "rejectionReason": "rejectionReason",
  "remoteId": "aasdf123",
  "returnCost": 1232,
  "returnReason": "Some Reason Value",
  "routingNumber": "123123123123",
  "sourceAccountId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "sourceAccountName": "My Account",
  "sourceAmount": 12345,
  "sourceCurrency": "val",
  "status": "status",
  "submittedDateTime": "2000-01-23T04:56:07.000+00:00",
  "traceNumber": "abodu123"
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
