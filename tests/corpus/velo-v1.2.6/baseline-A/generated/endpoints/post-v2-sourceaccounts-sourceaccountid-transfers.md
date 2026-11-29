---
title: "Transfer Funds between source accounts"
description: "Generated endpoint documentation for POST /v2/sourceAccounts/{sourceAccountId}/transfers"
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
# Endpoint: Transfer Funds between source accounts

## Summary

Transfer funds between source accounts for a Payor. The 'from' source account is identified in the URL, and is the account which will be debited. The 'to' (destination) source account is in the body, and is the account which will be credited. Both source accounts must belong to the same Payor. There must be sufficient balance in the 'from' source account, otherwise the transfer attempt will fail.

## Endpoint

- Method: `POST`
- URL: `/v2/sourceAccounts/{sourceAccountId}/transfers`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| sourceAccountId | string | yes | The 'from' source account id, which will be debited. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Request body is required. Fields not listed as required in the schema are optional.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| amount | integer | yes | Amount to transfer, in minor units. Format: int64. Minimum: 1. Maximum: 9999999999 |
| currency | string | yes | Needs SME input for field semantics. Example value: `USD`. Minimum length: 3. Maximum length: 3 |
| toSourceAccountId | string | yes | The 'to' source account id, which will be credited. Format: uuid |

## Request Example

```bash
curl -X POST "https://api.sandbox.velopayments.com/v2/sourceAccounts/3fa85f64-5717-4562-b3fc-2c963f66afa6/transfers" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"amount":800828191,"currency":"USD","toSourceAccountId":"046b6c7f-0b8a-43b9-b35d-6489e6daee91"}'
```

## Response Example

This operation returns `204` with no response body.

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
