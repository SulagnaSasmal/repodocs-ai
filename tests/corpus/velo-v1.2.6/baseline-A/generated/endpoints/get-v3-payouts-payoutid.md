---
title: "Get Payout Summary"
description: "Generated endpoint documentation for GET /v3/payouts/{payoutId}"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get Payout Summary

## Summary

Get payout summary - returns the current state of the payout.

## Endpoint

- Method: `GET`
- URL: `/v3/payouts/{payoutId}`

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
curl -X GET "https://api.sandbox.velopayments.com/v3/payouts/3fa85f64-5717-4562-b3fc-2c963f66afa6" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "acceptedPayments": [
    {
      "amount": 10000,
      "currencyType": "USD",
      "paymentMemo": "INV00112",
      "paymentMetadata": "invoiceeId_123|abc001:12345|xyz002:4567",
      "payorPaymentId": "123211321ABSD",
      "railsId": "SVB",
      "remoteId": "remoteId1234",
      "remoteSystemId": "OB012",
      "sourceAccountName": "Chase Bank Account"
    },
    {
      "amount": 10000,
      "currencyType": "USD",
      "paymentMemo": "INV00112",
      "paymentMetadata": "invoiceeId_123|abc001:12345|xyz002:4567",
      "payorPaymentId": "123211321ABSD",
      "railsId": "SVB",
      "remoteId": "remoteId1234",
      "remoteSystemId": "OB012",
      "sourceAccountName": "Chase Bank Account"
    }
  ],
  "accounts": [
    {
      "currency": "USD",
      "sourceAccountId": "cf81e490-4ab8-49c2-bd68-9d1e725480cb",
      "sourceAccountName": "AccountName",
      "totalPayoutCost": 1000000
    },
    {
      "currency": "USD",
      "sourceAccountId": "cf81e490-4ab8-49c2-bd68-9d1e725480cb",
      "sourceAccountName": "AccountName",
      "totalPayoutCost": 1000000
    }
  ],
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
  ],
  "paymentsAccepted": 9,
  "paymentsRejected": 1,
  "paymentsSubmitted": 10,
  "paymentsWithdrawn": 0,
  "payoutId": "cf81e490-4ab8-49c2-bd68-9d1e725480cb",
  "rejectedPayments": [
    {
      "amount": 10000,
      "currencyType": "USD",
      "lineNumber": 34,
      "message": "Payment cannot be processed because of the Payee's OFAC or Compliance Status",
      "paymentMetadata": "invoiceeId_123|abc001:12345|xyz002:4567",
      "payorPaymentId": "123211321ABSD",
      "reason": "The payee has not been onboarded",
      "reasonCode": "VE1012",
      "remoteId": "remoteIdVal123",
      "remoteSystemId": "OB012",
      "sourceAccountName": "Chase Bank Account"
    },
    {
      "amount": 10000,
      "currencyType": "USD",
      "lineNumber": 34,
      "message": "Payment cannot be processed because of the Payee's OFAC or Compliance Status",
      "paymentMetadata": "invoiceeId_123|abc001:12345|xyz002:4567",
      "payorPaymentId": "123211321ABSD",
      "reason": "The payee has not been onboarded",
      "reasonCode": "VE1012",
      "remoteId": "remoteIdVal123",
      "remoteSystemId": "OB012",
      "sourceAccountName": "Chase Bank Account"
    }
  ],
  "schedule": {
    "notificationsEnabled": true,
    "scheduleStatus": "SCHEDULED",
    "scheduledAt": "2000-01-23T04:56:07.000+00:00",
    "scheduledByPrincipalId": "8946953b-1e3b-49cf-9da4-b704cbb78f3e",
    "scheduledFor": "2000-01-23T04:56:07.000+00:00"
  },
  "status": "COMPLETED"
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 401 | Invalid access token. May be expired or invalid |
| 403 | The authentication does not have permissions to access the resource This usually occurs when there is a valid authentication instance (client or user) but they do not have the required permissions |
| 404 | The resource was not found or is no longer available |

Error response body (`401`):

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
  "httpStatusCode": 401
}
```

## Performance Notes

Needs SME input
