---
title: "Add Logo"
description: "Generated endpoint documentation for POST /v1/payors/{payorId}/branding/logos"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Add Logo

## Summary

Add Payor Logo

Logo file is used in your branding and emails sent to payees

## Endpoint

- Method: `POST`
- URL: `/v1/payors/{payorId}/branding/logos`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The Payor Id. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Request body is required. Content type: `multipart/form-data`. The schema does not declare which individual fields are required.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| logo | string | unspecified | Needs SME input for field semantics. Format: binary |

## Request Example

```bash
curl -X POST "https://api.sandbox.velopayments.com/v1/payors/3fa85f64-5717-4562-b3fc-2c963f66afa6/branding/logos" \
  -H "Authorization: Bearer <token>" \
  -F "logo=@<file>"
```

## Response Example

This operation returns `204` with no response body.

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Invalid request. See Error message payload for details of failure |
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
