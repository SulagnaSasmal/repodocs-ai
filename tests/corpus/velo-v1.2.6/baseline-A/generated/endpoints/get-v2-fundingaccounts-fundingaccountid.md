---
title: "Get Funding Account"
description: "Generated endpoint documentation for GET /v2/fundingAccounts/{fundingAccountId}"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get Funding Account

## Summary

Get Funding Account by ID

## Endpoint

- Method: `GET`
- URL: `/v2/fundingAccounts/{fundingAccountId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| fundingAccountId | string | yes | Needs SME input. Format: uuid |

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| sensitive | boolean | no | Needs SME input. Default: false |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v2/fundingAccounts/3fa85f64-5717-4562-b3fc-2c963f66afa6?sensitive=false" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

The spec's own example gives `routingNumber` as a integer, but its schema says string, so it is shown as a string here.

```json
{
  "accountName": "Payor Corp",
  "accountNumber": "7001001234",
  "archived": true,
  "country": "US",
  "currency": "USD",
  "id": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "name": "My Funding Account",
  "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "routingNumber": "12345678",
  "type": "FBO"
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Bad Request |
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
