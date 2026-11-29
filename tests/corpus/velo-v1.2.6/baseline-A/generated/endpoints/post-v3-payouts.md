---
title: "Submit Payout"
description: "Generated endpoint documentation for POST /v3/payouts"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Submit Payout

## Summary

Create a new payout and return a location header with a link to the payout

Basic validation of the payout is performed before returning but more comprehensive validation is done asynchronously

The results can be obtained by issuing a HTTP GET to the URL returned in the location header

**NOTE:** amount values in payments must be in 'minor units' format. E.g. cents for USD, pence for GBP etc with no decimal places

## Endpoint

- Method: `POST`
- URL: `/v3/payouts`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Request body is required. The spec also accepts `multipart/form-data` for this body; the fields and example below are for `application/json`. Fields not listed as required in the schema are optional. For nested fields, Required means required when the parent field is sent.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| payments | `array<object>` | yes | Needs SME input |
| payments[].amount | integer | yes | Amount to send to Payee The maximum payment amount is dependent on the currency . Format: int64. Minimum: 1 |
| payments[].currency | string | yes | Valid ISO 4217 3 letter currency code. See the [ISO specification](https://www.iso.org/iso-4217-currency-codes.html) for details. Minimum length: 3. Maximum length: 3. Pattern: `^[A-Z]{3}$` |
| payments[].paymentMemo | string | no | Any value here will override the memo value in the parent payout This should be the reference field on the statement seen by the payee (but not via ACH) . Minimum length: 0. Maximum length: 40 |
| payments[].paymentMetadata | string | no | Metadata about the payment that may be relevant to the specific rails or remote system making the payout The structure of the data will be dictated by the requirements of the payment rails . Minimum length: 0. Maximum length: 512 |
| payments[].payorPaymentId | string | no | A reference identifier for the payor for the given payee payment. Minimum length: 0. Maximum length: 40 |
| payments[].remoteId | string | yes | Your identifier for the payee. Minimum length: 1. Maximum length: 100 |
| payments[].remoteSystemId | string | no | The identifier for the remote payments system if not Velo Should only be used after consultation with Velo Payments . Minimum length: 1. Maximum length: 100 |
| payments[].sourceAccountName | string | yes | Must match a valid source account name belonging to the payor. Minimum length: 1. Maximum length: 64 |
| payments[].transmissionType | string | no | Optionally choose a specific transmission method for the payment. Allowed values: `SAME_DAY_ACH`, `WIRE`, `ACH`, `LOCAL`, `SWIFT` |
| payoutFromPayorId | string | no | The id of the payor whose source account(s) will be debited payoutFromPayorId and payoutToPayorId must be both supplied or both omitted . Format: uuid |
| payoutMemo | string | no | Text applied to all payment memos unless specified explicitly on a payment This should be the reference field on the statement seen by the payee (but not via ACH) . Maximum length: 40 |
| payoutToPayorId | string | no | The id of the payor whose payees will be paid payoutFromPayorId and payoutToPayorId must be both supplied or both omitted . Format: uuid |

## Request Example

```bash
curl -X POST "https://api.sandbox.velopayments.com/v3/payouts" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"payments":[{"amount":1299,"currency":"USD","paymentMemo":"my memo","paymentMetadata":"invoiceeId_123|abc001:12345|xyz002:4567","payorPaymentId":"123211321ABSD","remoteId":"remoteId1234","remoteSystemId":"remoteSystemId","sourceAccountName":"MyAccountName","transmissionType":"ACH"},{"amount":1299,"currency":"USD","paymentMemo":"my memo","paymentMetadata":"invoiceeId_123|abc001:12345|xyz002:4567","payorPaymentId":"123211321ABSD","remoteId":"remoteId1234","remoteSystemId":"remoteSystemId","sourceAccountName":"MyAccountName","transmissionType":"ACH"},{"amount":1299,"currency":"USD","paymentMemo":"my memo","paymentMetadata":"invoiceeId_123|abc001:12345|xyz002:4567","payorPaymentId":"123211321ABSD","remoteId":"remoteId1234","remoteSystemId":"remoteSystemId","sourceAccountName":"MyAccountName","transmissionType":"ACH"},{"amount":1299,"currency":"USD","paymentMemo":"my memo","paymentMetadata":"invoiceeId_123|abc001:12345|xyz002:4567","payorPaymentId":"123211321ABSD","remoteId":"remoteId1234","remoteSystemId":"remoteSystemId","sourceAccountName":"MyAccountName","transmissionType":"ACH"},{"amount":1299,"currency":"USD","paymentMemo":"my memo","paymentMetadata":"invoiceeId_123|abc001:12345|xyz002:4567","payorPaymentId":"123211321ABSD","remoteId":"remoteId1234","remoteSystemId":"remoteSystemId","sourceAccountName":"MyAccountName","transmissionType":"ACH"}],"payoutFromPayorId":"c4261044-13df-4a6c-b1d4-fa8be2b46f5a","payoutMemo":"Monthly Payment","payoutToPayorId":"9afc6b39-de12-466a-a9ca-07c7a23b312d"}'
```

## Response Example

This operation returns `202` with no response body.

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
