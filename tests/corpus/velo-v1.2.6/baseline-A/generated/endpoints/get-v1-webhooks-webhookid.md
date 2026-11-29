---
title: "Get details about the given webhook"
description: "Generated endpoint documentation for GET /v1/webhooks/{webhookId}"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get details about the given webhook

## Summary

Get details about the given webhook.

## Endpoint

- Method: `GET`
- URL: `/v1/webhooks/{webhookId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| webhookId | string | yes | Webhook id. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v1/webhooks/3fa85f64-5717-4562-b3fc-2c963f66afa6" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

Some values in the spec's own example break its own schema: `categories[]` was null, which the schema does not allow. It is replaced here with a value that fit; confirm with an SME.

```json
{
  "authorizationHeader": "authorizationHeader",
  "categories": [
    "payment",
    "payment"
  ],
  "enabled": true,
  "id": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "payorId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "webhookUrl": "webhookUrl"
}
```

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Bad Request, Invalid path parameter |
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
