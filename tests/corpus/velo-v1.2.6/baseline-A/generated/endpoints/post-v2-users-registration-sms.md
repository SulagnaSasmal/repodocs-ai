---
title: "Register SMS Number"
description: "Generated endpoint documentation for POST /v2/users/registration/sms"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Register SMS Number

## Summary

Register an Sms number and send an OTP to it

Used for manual verification of a user

The backoffice user initiates the request to send the OTP to the user's sms

The user then reads back the OTP which the backoffice user enters in the verifactionCode property for requests that require it

## Endpoint

- Method: `POST`
- URL: `/v2/users/registration/sms`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Request body is required. Fields not listed as required in the schema are optional.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| smsNumber | string | yes | The phone number of a device that the user can receive sms messages on. Pattern: `^\+[1-9]\d{1,14}$` |

## Request Example

Some values in the spec's own example break its own schema: `smsNumber` is '11235555555', which does not match the spec's pattern ^\+[1-9]\d{1,14}$. It is replaced here with a value that fit; confirm with an SME.

```bash
curl -X POST "https://api.sandbox.velopayments.com/v2/users/registration/sms" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"smsNumber":"+11"}'
```

## Response Example

This operation returns `204` with no response body.

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Invalid request. See Error message payload for details of failure |
| 401 | Invalid access token. May be expired or invalid |
| 403 | The authentication does not have permissions to access the resource This usually occurs when there is a valid authentication instance (client or user) but they do not have the required permissions |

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
