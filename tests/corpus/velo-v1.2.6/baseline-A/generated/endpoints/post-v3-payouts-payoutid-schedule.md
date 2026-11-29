---
title: "Schedule a payout"
description: "Generated endpoint documentation for POST /v3/payouts/{payoutId}/schedule"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Schedule a payout

## Summary

Schedule a payout for auto-instruction in the future
or update existing payout schedule if the payout has been scheduled before.

## Endpoint

- Method: `POST`
- URL: `/v3/payouts/{payoutId}/schedule`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payoutId | string | yes | Id of the payout. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Request body is optional.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| notificationsEnabled | boolean | yes | Flag to indicate whether to receive notifications when scheduled payout is processed |
| scheduledFor | string | yes | UTC timestamp for instructing the payout. Format is ISO-8601. Format: date-time |

## Request Example

```bash
curl -X POST "https://api.sandbox.velopayments.com/v3/payouts/3fa85f64-5717-4562-b3fc-2c963f66afa6/schedule" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"notificationsEnabled":true,"scheduledFor":"2025-01-01T10:00:00Z"}'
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
| 409 | The request contained data that would result in a duplicate value |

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
