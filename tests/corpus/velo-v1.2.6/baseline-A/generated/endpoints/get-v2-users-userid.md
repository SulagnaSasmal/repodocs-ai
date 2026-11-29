---
title: "Get User"
description: "Generated endpoint documentation for GET /v2/users/{userId}"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Get User

## Summary

Get a Single User by Id.

## Endpoint

- Method: `GET`
- URL: `/v2/users/{userId}`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| userId | string | yes | The UUID of the User. Format: uuid |

## Query Parameters

Not applicable.

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v2/users/3fa85f64-5717-4562-b3fc-2c963f66afa6" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

Some values in the spec's own example break its own schema: `primaryContactNumber` is '11235555555', which does not match the spec's pattern ^\+[1-9]\d{1,14}$; `roles[]` was a string; the schema says object; `secondaryContactNumber` is '11235555550', which does not match the spec's pattern ^\+[1-9]\d{1,14}$; `smsNumber` is '11235555555', which does not match the spec's pattern ^\+[1-9]\d{1,14}$. They are replaced here with values that fit; confirm with an SME.

```json
{
  "companyName": "Acme Corp",
  "email": "foo@example.com",
  "entityId": "7fffa261-ac68-49e6-b605-d24a444d9206",
  "firstName": "John",
  "id": "8bbf301c-948f-4445-b411-357eec53e441",
  "lastName": "Doe",
  "lockedOut": true,
  "lockedOutTimestamp": "2000-01-23T04:56:07.000+00:00",
  "mfaStatus": "REGISTERED",
  "mfaType": "TOTP",
  "primaryContactNumber": "+11",
  "roles": [
    {
      "name": "payor.admin"
    }
  ],
  "secondaryContactNumber": "+11",
  "smsNumber": "+11",
  "status": "ENABLED",
  "userType": "PAYOR"
}
```

## Error Codes

| Code | Description |
| --- | --- |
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
