---
title: "Ping Webhook V1"
description: "Generated endpoint documentation for POST /v1/webhooks/{webhookId}/ping"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Ping Webhook V1

## Summary

Ping Webhook V1

## Endpoint

- Method: `POST`
- URL: `/v1/webhooks/{webhookId}/ping`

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
curl -X POST "https://api.sandbox.velopayments.com/v1/webhooks/3fa85f64-5717-4562-b3fc-2c963f66afa6/ping" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `202`

```json
{
  "id": "046b6c7f-0b8a-43b9-b35d-6489e6daee91",
  "webhookId": "046b6c7f-0b8a-43b9-b35d-6489e6daee91"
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
