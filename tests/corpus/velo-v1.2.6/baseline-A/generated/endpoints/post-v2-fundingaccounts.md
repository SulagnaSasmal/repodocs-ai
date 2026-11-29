---
title: "Create Funding Account"
description: "Generated endpoint documentation for POST /v2/fundingAccounts"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Create Funding Account

## Summary

Create Funding Account

## Endpoint

- Method: `POST`
- URL: `/v2/fundingAccounts`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Request body is optional.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| accountName | string | no | Required if type is either FBO or PRIVATE. Minimum length: 1. Maximum length: 22 |
| accountNumber | string | no | Required if type is either FBO or PRIVATE. Minimum length: 4. Maximum length: 17 |
| currency | string | no | ISO 4217 currency code, Required if type is either WUBS_DECOUPLED or PRIVATE. Minimum length: 3. Maximum length: 3 |
| name | string | yes | Needs SME input for field semantics. Minimum length: 3. Maximum length: 30 |
| payorId | string | yes | Needs SME input for field semantics. Format: uuid |
| routingNumber | string | no | Required if type is either FBO or PRIVATE. Minimum length: 6. Maximum length: 9 |
| type | string | yes | Needs SME input for field semantics. Allowed values: `FBO`, `WUBS_DECOUPLED`, `PRIVATE` |

## Request Example

The spec's own example gives `accountNumber`, `routingNumber` as integers, but their schemas say string, so they are shown as strings here.

```bash
curl -X POST "https://api.sandbox.velopayments.com/v2/fundingAccounts" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"accountName":"My Account Name","accountNumber":"1231231234556","name":"My FBO Account","payorId":"ee53e01d-c078-43fd-abd4-47e92f4a06cf","routingNumber":"123456789","type":"FBO"}'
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
