---
title: "List Users"
description: "Generated endpoint documentation for GET /v2/users"
service: "velo-payments-apis"
component: "endpoint"
owner: "payments-eng"
api_version: "2.34.63"
status: "draft"
dependencies: []
last_reviewed: "2026-11-28"
security_impact: "medium"
---
# Endpoint: List Users

## Summary

Get a paginated response listing the Users

## Endpoint

- Method: `GET`
- URL: `/v2/users`

## Authentication Requirements

Authentication is required. Use OAuth 2.0: This API uses OAuth 2 with the Client Credentials grant flow.

## Path Parameters

Not applicable.

## Query Parameters

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| type | string | no | The Type of the User. Allowed values: `BACKOFFICE`, `PAYOR`, `PAYEE` |
| status | string | no | The status of the User. Allowed values: `ENABLED`, `DISABLED`, `PENDING` |
| entityId | string | no | The entityId of the User. Format: uuid |
| payeeType | string | no | The Type of the Payee entity. Either COMPANY or INDIVIDUAL. Allowed values: `COMPANY`, `INDIVIDUAL` |
| page | integer | no | Page number. Default is 1. Format: int32 |
| pageSize | integer | no | The number of results to return in a page. Default: 25. Format: int32. Minimum: 1. Maximum: 100 |
| sort | string | no | List of sort fields (e.g. ?sort=email:asc,lastName:asc) Default is email:asc 'name' The supported sort fields are - email, lastNmae. Pattern: `[a-zA-Z]+[:desc\|:asc]` |

## Request Body

Not applicable.

## Request Example

```bash
curl -X GET "https://api.sandbox.velopayments.com/v2/users?type=PAYOR&status=ENABLED&entityId=3fa85f64-5717-4562-b3fc-2c963f66afa6&payeeType=COMPANY&page=1&pageSize=25&sort=email%3Aasc" \
  -H "Authorization: Bearer <token>"
```

## Response Example

Status: `200`

Some values in the spec's own example break its own schema: `content[].primaryContactNumber` is '11235555555', which does not match the spec's pattern ^\+[1-9]\d{1,14}$; `content[].roles[]` was a string; the schema says object; `content[].secondaryContactNumber` is '11235555550', which does not match the spec's pattern ^\+[1-9]\d{1,14}$; `content[].smsNumber` is '11235555555', which does not match the spec's pattern ^\+[1-9]\d{1,14}$. They are replaced here with values that fit; confirm with an SME.

```json
{
  "content": [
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
    },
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
  ],
  "links": [
    {
      "href": "https://api.sandbox.velopayments.com/v2/users??type=PAYOR&page=1&pageSize=10",
      "rel": "first"
    },
    {
      "href": "https://api.sandbox.velopayments.com/v2/users??type=PAYOR&page=1&pageSize=10",
      "rel": "first"
    }
  ],
  "page": {
    "numberOfElements": 12,
    "page": 1,
    "pageSize": 25,
    "totalElements": 33,
    "totalPages": 2
  }
}
```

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
