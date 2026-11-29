---
title: "Create Application"
description: "Generated endpoint documentation for POST /v1/payors/{payorId}/applications"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Create Application

## Summary

Create an application for the given Payor ID.

Applications provide a means to group your API Keys

For example you might have an SAP application that you wish to integrate with Velo

You can create an application and then create one or more API keys for the application

## Endpoint

- Method: `POST`
- URL: `/v1/payors/{payorId}/applications`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The Payor Id. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Request body is required. Fields not listed as required in the schema are optional.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| description | string | no | Description of the application. Nullable. Minimum length: 2. Maximum length: 1024 |
| name | string | yes | The name of the application. Minimum length: 2. Maximum length: 100 |

## Request Example

```bash
curl -X POST "https://api.sandbox.velopayments.com/v1/payors/3fa85f64-5717-4562-b3fc-2c963f66afa6/applications" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"description":"SAP Application integration","name":"SAP"}'
```

## Response Example

This operation returns `201` with no response body.

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Invalid request. See Error message payload for details of failure |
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
