---
title: "Deschedule a payout"
description: "Generated endpoint documentation for DELETE /v3/payouts/{payoutId}/schedule"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Deschedule a payout

## Summary

Remove the schedule for a scheduled payout

## Endpoint

- Method: `DELETE`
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

Not applicable.

## Request Example

```bash
curl -X DELETE "https://api.sandbox.velopayments.com/v3/payouts/3fa85f64-5717-4562-b3fc-2c963f66afa6/schedule" \
  -H "Authorization: Bearer <token>"
```

## Response Example

This operation returns `204` with no response body.

## Error Codes

| Code | Description |
| --- | --- |
| 401 | Invalid access token. May be expired or invalid |
| 403 | The authentication does not have permissions to access the resource This usually occurs when there is a valid authentication instance (client or user) but they do not have the required permissions |
| 404 | The resource was not found or is no longer available |
| 409 | The request contained data that would result in a duplicate value |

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
