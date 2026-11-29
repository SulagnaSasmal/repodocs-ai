---
title: "Invite a User"
description: "Generated endpoint documentation for POST /v2/users/invite"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Invite a User

## Summary

Create a User and invite them to the system

## Endpoint

- Method: `POST`
- URL: `/v2/users/invite`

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
| email | string | yes | the email address of the invited user. Format: email |
| entityId | string | no | The payorId or payeeId or null if the user is a backoffice admin. Nullable. Format: uuid |
| firstName | string | no | Needs SME input for field semantics. Example value: `John`. Minimum length: 1. Maximum length: 128 |
| lastName | string | no | Needs SME input for field semantics. Example value: `Doe`. Minimum length: 1. Maximum length: 128 |
| mfaType | string | yes | The MFA type that the user will use The type may be conditional on the role(s) the user has . Allowed values: `SMS`, `YUBIKEY`, `TOTP` |
| primaryContactNumber | string | yes | The main contact number for the user. Pattern: `^\+[1-9]\d{1,14}$` |
| roles | `array<string>` | yes | The role(s) for the user The role must exist The role can be a custom role or a system role but the invoker must have the permissions to assign the role System roles are: velo.backoffice.admin, velo.payor.master_admin, velo.payor.admin, velo.payor.support, velo.payee.admin, velo.payee.support |
| secondaryContactNumber | string | no | The secondary contact number for the user. Nullable. Pattern: `^\+[1-9]\d{1,14}$` |
| smsNumber | string | yes | The phone number of a device that the user can receive sms messages on. Pattern: `^\+[1-9]\d{1,14}$` |
| userType | string | no | Will default to PAYOR if not provided but entityId is provided. Allowed values: `BACKOFFICE`, `PAYOR`, `PAYEE` |
| verificationCode | string | no | Optional property that MUST be suppied when manually verifying a user The user's smsNumber is registered via a separate endpoint and an OTP sent to them. Nullable. Minimum length: 6. Maximum length: 6 |

## Request Example

Some values in the spec's own example break its own schema: `primaryContactNumber` is '11235555555', which does not match the spec's pattern ^\+[1-9]\d{1,14}$; `secondaryContactNumber` is '11235555550', which does not match the spec's pattern ^\+[1-9]\d{1,14}$; `smsNumber` is '11235555555', which does not match the spec's pattern ^\+[1-9]\d{1,14}$. They are replaced here with values that fit; confirm with an SME.

```bash
curl -X POST "https://api.sandbox.velopayments.com/v2/users/invite" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"email":"foo@example.com","entityId":"7fffa261-ac68-49e6-b605-d24a444d9206","firstName":"John","lastName":"Doe","mfaType":"TOTP","primaryContactNumber":"+11","roles":["velo.payor.admin"],"secondaryContactNumber":"+11","smsNumber":"+11","userType":"PAYEE","verificationCode":"123456"}'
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
| 412 | The request could not be completed as a precondition was not met |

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
