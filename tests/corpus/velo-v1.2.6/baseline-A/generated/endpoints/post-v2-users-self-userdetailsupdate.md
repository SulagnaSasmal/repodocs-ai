---
title: "Update User Details for self"
description: "Generated endpoint documentation for POST /v2/users/self/userDetailsUpdate"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Update User Details for self

## Summary

Update the profile details for the given user

Only Payee user types are supported

## Endpoint

- Method: `POST`
- URL: `/v2/users/self/userDetailsUpdate`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Request Body

Request body is required. The schema does not declare which individual fields are required.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| email | string | unspecified | the email address of the user. Nullable. Format: email |
| firstName | string | unspecified | Needs SME input for field semantics. Example value: `John`. Nullable. Minimum length: 1. Maximum length: 128 |
| lastName | string | unspecified | Needs SME input for field semantics. Example value: `Doe`. Nullable. Minimum length: 1. Maximum length: 128 |
| primaryContactNumber | string | unspecified | The main contact number for the user. Nullable. Pattern: `^\+[1-9]\d{1,14}$` |
| secondaryContactNumber | string | unspecified | The secondary contact number for the user. Nullable. Pattern: `^\+[1-9]\d{1,14}$` |
| smsNumber | string | unspecified | The phone number of a device that the user can receive sms messages on. Nullable. Pattern: `^\+[1-9]\d{1,14}$` |

## Request Example

Some values in the spec's own example break its own schema: `primaryContactNumber` is '11235555555', which does not match the spec's pattern ^\+[1-9]\d{1,14}$; `secondaryContactNumber` is '11235555550', which does not match the spec's pattern ^\+[1-9]\d{1,14}$; `smsNumber` is '11235555555', which does not match the spec's pattern ^\+[1-9]\d{1,14}$. They are replaced here with values that fit; confirm with an SME.

```bash
curl -X POST "https://api.sandbox.velopayments.com/v2/users/self/userDetailsUpdate" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"email":"foo@example.com","firstName":"John","lastName":"Doe","primaryContactNumber":"+11","secondaryContactNumber":"+11","smsNumber":"+11"}'
```

## Response Example

This operation returns `204` with no response body.

## Error Codes

| Code | Description |
| --- | --- |
| 400 | Invalid request. See Error message payload for details of failure |
| 401 | Invalid access token. May be expired or invalid |
| 403 | The authentication does not have permissions to access the resource This usually occurs when there is a valid authentication instance (client or user) but they do not have the required permissions |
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
