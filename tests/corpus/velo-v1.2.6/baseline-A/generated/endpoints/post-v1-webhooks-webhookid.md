---
title: "Update Webhook"
description: "Generated endpoint documentation for POST /v1/webhooks/{webhookId}"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Update Webhook

## Summary

Update Webhook

## Endpoint

- Method: `POST`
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

Request body is optional.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| authorizationHeader | string | no | the authorization header to include with the notification. Nullable. Minimum length: 4. Maximum length: 1000. Pattern: `.\*` |
| categories | `array<string>` | no | The notification categories to enable. Allowed values for each item: `payment`, `payee`, `debit`. Nullable |
| enabled | boolean | no | whether the webhook is enabled. |
| webhookUrl | string | no | the webhook URL to use. Minimum length: 6. Maximum length: 2000 |

## Request Example

Some values in the spec's own example break its own schema: `categories[]` was null, which the schema does not allow. It is replaced here with a value that fit; confirm with an SME.

```bash
curl -X POST "https://api.sandbox.velopayments.com/v1/webhooks/3fa85f64-5717-4562-b3fc-2c963f66afa6" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"authorizationHeader":"authorizationHeader","categories":["payment","payment"],"enabled":true,"webhookUrl":"webhookUrl"}'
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
