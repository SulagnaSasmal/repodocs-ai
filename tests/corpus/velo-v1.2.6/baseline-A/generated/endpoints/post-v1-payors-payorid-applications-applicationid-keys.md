---
title: "Create API Key"
description: "Generated endpoint documentation for POST /v1/payors/{payorId}/applications/{applicationId}/keys"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Create API Key

## Summary

Create an an API key for the given payor Id and application Id

You can create multiple API Keys for a given application

API Keys are programmatic users for integrating your application with the Velo platform

## Endpoint

- Method: `POST`
- URL: `/v1/payors/{payorId}/applications/{applicationId}/keys`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| payorId | string | yes | The Payor Id. Format: uuid |
| applicationId | string | yes | Application ID. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Request body is required. Fields not listed as required in the schema are optional.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| description | string | no | Description of the key. Nullable. Minimum length: 2. Maximum length: 1024 |
| name | string | yes | A name for the key. Minimum length: 2. Maximum length: 100 |
| roles | `array<string>` | yes | A role to assign to the key. If you want your API key to have write access then assign the role velo.payor.admin A later version will change this property from a list to string . Allowed values for each item: `velo.payor.admin`, `velo.payor.support` |

## Request Example

```bash
curl -X POST "https://api.sandbox.velopayments.com/v1/payors/3fa85f64-5717-4562-b3fc-2c963f66afa6/applications/3fa85f64-5717-4562-b3fc-2c963f66afa6/keys" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"description":"Key for iOS mobile application","name":"iOS Key","roles":["velo.payor.admin"]}'
```

## Response Example

Status: `200`

```json
{
  "apiKey": "385d4506-e7dd-446e-a092-5f30b98e7b26",
  "apiSecret": "f25767d9-342a-48ac-a788-0a7a38ae6fb3"
}
```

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
