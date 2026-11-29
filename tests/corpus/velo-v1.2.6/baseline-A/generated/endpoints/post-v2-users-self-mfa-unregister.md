---
title: "Unregister MFA for Self"
description: "Generated endpoint documentation for POST /v2/users/self/mfa/unregister"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: Unregister MFA for Self

## Summary

Unregister the MFA device for the user

If the user does not require further verification then a register new MFA device token will be sent to them via their email address

## Endpoint

- Method: `POST`
- URL: `/v2/users/self/mfa/unregister`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

Not applicable.

## Header Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| Authorization | string | no | Bearer token authorization leg of validate |

## Request Body

Request body is required. Fields not listed as required in the schema are optional.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| mfaType | string | yes | The type of the MFA device. Allowed values: `SMS`, `YUBIKEY`, `TOTP` |

## Request Example

```bash
curl -X POST "https://api.sandbox.velopayments.com/v2/users/self/mfa/unregister" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"mfaType":"TOTP"}'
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
