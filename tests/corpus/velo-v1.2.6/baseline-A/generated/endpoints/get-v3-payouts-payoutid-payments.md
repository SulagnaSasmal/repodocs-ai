---
title: "Retrieve payments for a payout"
description: "Generated endpoint documentation for GET /v3/payouts/{payoutId}/payments"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Retrieve payments for a payout

## Summary

Retrieve payments for a payout

## Endpoint

- Method: `GET`
- URL: `/v3/payouts/{payoutId}/payments`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payoutId | string | yes | Id of the payout. Format: uuid |

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| status | string | no | Payment Status • ACCEPTED: any payment which was accepted at submission time (status may have changed since) • REJECTED: any payment rejected by initial submission processing • WITHDRAWN: any payment which has been withdrawn • WITHDRAWABLE: any payment eligible for withdrawal. Allowed values: `ACCEPTED`, `REJECTED`, `WITHDRAWN`, `WITHDRAWABLE` |
| remoteId | string | no | The remote id of the payees. |
| payorPaymentId | string | no | Payor's Id of the Payment |
| sourceAccountName | string | no | Physical Account Name |
| transmissionType | string | no | Transmission Type • ACH • SAME_DAY_ACH • WIRE. Allowed values: `ACH`, `SAME_DAY_ACH`, `WIRE` |
| paymentMemo | string | no | Payment Memo of the Payment |
| pageSize | integer | no | The number of results to return in a page. Default: 25. Format: int32. Minimum: 1. Maximum: 100 |
| page | integer | no | Page number. Default is 1. Format: int32 |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v3/payouts/3fa85f64-5717-4562-b3fc-2c963f66afa6/payments?status=ACCEPTED&transmissionType=ACH&pageSize=25&page=1" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

```json
{
  "content": [
    {
      "amount": 10000,
      "autoWithdrawnReasonCode": "VE0003",
      "currency": "USD",
      "payee": {
        "company": {
          "companyName": "ACME Anvils PLC"
        },
        "individual": {
          "name": {
            "firstName": "Fred",
            "lastName": "Flintstone"
          }
        },
        "payeeId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91"
      },
      "paymentId": "859af785-223b-4d5b-a708-5fa57f006dbb",
      "paymentMemo": "INV00112",
      "paymentMetadata": "invoiceeId_123|abc001:12345|xyz002:4567",
      "payorPaymentId": "123211321ABSD",
      "railsId": "SVB",
      "remoteId": "remoteIdVal123",
      "remoteSystemId": "OB012",
      "sourceAccountName": "Chase Bank Account",
      "status": "AWAITING_FUNDS",
      "transmissionType": "LOCAL",
      "withdrawable": false
    },
    {
      "amount": 10000,
      "autoWithdrawnReasonCode": "VE0003",
      "currency": "USD",
      "payee": {
        "company": {
          "companyName": "ACME Anvils PLC"
        },
        "individual": {
          "name": {
            "firstName": "Fred",
            "lastName": "Flintstone"
          }
        },
        "payeeId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91"
      },
      "paymentId": "859af785-223b-4d5b-a708-5fa57f006dbb",
      "paymentMemo": "INV00112",
      "paymentMetadata": "invoiceeId_123|abc001:12345|xyz002:4567",
      "payorPaymentId": "123211321ABSD",
      "railsId": "SVB",
      "remoteId": "remoteIdVal123",
      "remoteSystemId": "OB012",
      "sourceAccountName": "Chase Bank Account",
      "status": "AWAITING_FUNDS",
      "transmissionType": "LOCAL",
      "withdrawable": false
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
| 404 | The resource was not found or is no longer available |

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
